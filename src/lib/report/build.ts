import { currentCost } from "@/lib/engine/price";
import { formatUsd } from "@/lib/format";
import { recommend } from "@/lib/optimise/recommend";
import {
  SCENARIOS,
  STRATEGIES,
  simulateWorkload,
  type ScenarioId,
} from "@/lib/optimise/simulate";
import { CAPACITY_NOTE, EVIDENCE_NAMES, STRATEGY_INFO } from "@/lib/optimise/strategy-info";
import type { CandidateModel, OptimiseCatalogue } from "@/lib/optimise/types";
import { QUALITY_NAMES, TASK_NAMES } from "@/lib/workload/limits";
import { cleanName, type ReportRequest } from "./request";
import { REPORT_VERSION, publicReportSchema, type PublicReport } from "./snapshot";

const SCENARIO_IDS: ScenarioId[] = ["conservative", "balanced", "aggressive"];

const SUITABILITY = {
  "benchmark-match": "Fits your quality setting and scores at least as well on the task's benchmark",
  provisional: "Fits your quality setting; scores lower or your model has no score to compare",
} as const;

export interface ReportContext {
  id: string;
  createdAt: Date;
  catalogVersion: string;
}

export type BuildResult = { ok: true; report: PublicReport } | { ok: false; reason: "nothing-priced" };

function lineName(request: ReportRequest, lineId: string, index: number): string {
  const fallback = `Workload ${index + 1}`;
  if (!request.includeNames) return fallback;
  const raw = request.names?.[lineId];
  const cleaned = raw ? cleanName(raw) : "";
  return cleaned || fallback;
}

function sourcesFor(models: CandidateModel[]): PublicReport["sources"] {
  const seen = new Map<string, PublicReport["sources"][number]>();
  const add = (label: string, source: { url: string; checkedOn: string } | undefined) => {
    if (!source || !URL.canParse(source.url)) return;
    const key = `${label}|${source.url}`;
    if (!seen.has(key)) seen.set(key, { label, url: source.url, checkedOn: source.checkedOn });
  };
  for (const model of models) {
    add(`${model.provider} ${model.name} list prices`, model.source);
    add(`${model.provider} ${model.name} prompt caching`, model.cache?.source);
    add(`${model.provider} ${model.name} batch discount`, model.batch?.source);
  }
  return [...seen.values()].slice(0, 60);
}

function describeModels(models: CandidateModel[]): string {
  const unique = [...new Map(models.map((model) => [model.id, model])).values()];
  if (unique.length === 1) return `${unique[0].provider} ${unique[0].name}`;
  const providers = [...new Set(unique.map((model) => model.provider))];
  return `${unique.length} models across ${providers.join(", ")}`;
}

/**
 * Builds the public snapshot from checked form lines. Every figure is computed here, on the server, from
 * the price catalogue, so nothing the browser claims about costs or savings is trusted or stored.
 */
export function buildReport(request: ReportRequest, catalogue: OptimiseCatalogue, context: ReportContext): BuildResult {
  const simulation = simulateWorkload(request.lines, catalogue, request.assumptions);
  if (simulation.lines.length === 0) return { ok: false, reason: "nothing-priced" };

  const byId = new Map(catalogue.models.map((model) => [model.id, model]));
  const priced = request.lines.filter((line) => simulation.lines.some((item) => item.lineId === line.id));
  const usedModels: CandidateModel[] = [];

  const lines = priced.map((line, index): PublicReport["lines"][number] => {
    const model = byId.get(line.modelId)!;
    usedModels.push(model);
    const cost = currentCost(line, model);
    const sim = simulation.lines.find((item) => item.lineId === line.id)!;
    const advice = recommend(line, catalogue);
    const comparison: PublicReport["lines"][number]["comparison"] = [
      {
        provider: model.provider,
        name: model.name,
        current: true,
        monthlyCost: cost.monthlyCost,
        annualCost: cost.annualCost,
        monthlySaving: 0,
        savingShare: 0,
        suitability: "Your current model",
        confidence: "current",
      },
    ];
    if (advice.ok) {
      for (const item of advice.recommendations) {
        const candidate = byId.get(item.model.id);
        if (candidate) usedModels.push(candidate);
        comparison.push({
          provider: item.model.provider,
          name: item.model.name,
          current: false,
          monthlyCost: item.monthlyCost,
          annualCost: item.monthlyCost * 12,
          monthlySaving: item.monthlySaving,
          savingShare: item.savingShare,
          suitability: SUITABILITY[item.confidence],
          confidence: item.confidence,
        });
      }
    }
    for (const target of [sim.switchTo, sim.routeTo]) {
      const candidate = target && byId.get(target.id);
      if (candidate) usedModels.push(candidate);
    }
    return {
      ref: `W${index + 1}`,
      name: lineName(request, line.id, request.lines.indexOf(line)),
      provider: model.provider,
      model: model.name,
      task: TASK_NAMES[line.task],
      quality: QUALITY_NAMES[line.quality],
      requestsPerMonth: line.requestsPerMonth,
      inputTokens: line.inputTokens,
      outputTokens: line.outputTokens,
      usesCaching: line.usesCaching,
      usesBatch: line.usesBatch,
      cost: {
        inputCost: cost.inputCost,
        outputCost: cost.outputCost,
        storageCost: cost.storageCost,
        monthly: cost.monthlyCost,
        annual: cost.annualCost,
        perRequest: cost.costPerRequest,
      },
      optimisedMonthly: sim.final,
      ...(sim.switchTo ? { switchTo: { provider: sim.switchTo.provider, name: sim.switchTo.name } } : {}),
      ...(sim.routeTo ? { routeTo: { provider: sim.routeTo.provider, name: sim.routeTo.name } } : {}),
      comparison,
      outcomes: sim.outcomes.map(({ strategy, status, saving, note }) => ({ strategy, status, saving, note })),
    };
  });

  const sum = (pick: (line: (typeof lines)[number]) => number) => lines.reduce((total, line) => total + pick(line), 0);
  const requestsPerMonth = sum((line) => line.requestsPerMonth);
  const monthly = simulation.baseline;

  const strategies = STRATEGIES.map((id): PublicReport["strategies"][number] => {
    const info = STRATEGY_INFO[id];
    const applied = simulation.lines.flatMap((sim) => sim.outcomes.filter((outcome) => outcome.strategy === id && outcome.status === "applied"));
    const notes = lines.flatMap((line) =>
      line.outcomes.filter((outcome) => outcome.strategy === id).map((outcome) => `${line.ref} ${line.name}: ${outcome.note}`),
    );
    return {
      id,
      title: info.title,
      description: info.description,
      difficulty: info.difficulty,
      evidence: EVIDENCE_NAMES[info.evidence],
      basis: info.basis,
      monthlySaving: simulation.byStrategy[id],
      annualSaving: simulation.byStrategy[id] * 12,
      linesApplied: applied.length,
      notes: notes.slice(0, 10),
    };
  });

  const scenarios = SCENARIO_IDS.map((id): PublicReport["scenarios"][number] => {
    const run = id === request.scenario ? simulation : simulateWorkload(request.lines, catalogue, SCENARIOS[id].assumptions);
    return {
      id,
      label: SCENARIOS[id].label,
      summary: SCENARIOS[id].summary,
      optimisedMonthly: run.final,
      optimisedAnnual: run.final * 12,
      monthlySaving: run.monthlySaving,
      annualSaving: run.annualSaving,
      savingShare: run.savingShare,
    };
  });

  const recommendations = finalRecommendations(strategies, lines);
  const tasks = [...new Set(priced.map((line) => line.task))];

  const report: PublicReport = {
    version: REPORT_VERSION,
    id: context.id,
    createdAt: context.createdAt.toISOString(),
    catalogVersion: context.catalogVersion,
    workloadName: lines.length === 1 ? lines[0].name : `${lines.length} workloads`,
    currentModel: describeModels(priced.map((line) => byId.get(line.modelId)!)),
    scenario: {
      id: request.scenario,
      label: request.scenario === "custom" ? "Custom" : SCENARIOS[request.scenario].label,
      assumptions: request.assumptions,
    },
    totals: {
      requestsPerMonth,
      inputCost: sum((line) => line.cost.inputCost),
      outputCost: sum((line) => line.cost.outputCost),
      storageCost: sum((line) => line.cost.storageCost),
      monthly,
      annual: monthly * 12,
      perRequest: requestsPerMonth > 0 ? monthly / requestsPerMonth : 0,
      optimisedMonthly: simulation.final,
      optimisedAnnual: simulation.final * 12,
      monthlySaving: simulation.monthlySaving,
      annualSaving: simulation.annualSaving,
      savingShare: simulation.savingShare,
    },
    lines,
    skippedLines: simulation.skipped.length,
    strategies,
    scenarios,
    benchmarks: tasks.map((task) => ({ task: TASK_NAMES[task], name: catalogue.benchmarks[task].name, url: catalogue.benchmarks[task].url })),
    sources: sourcesFor(usedModels),
    capacityNote: CAPACITY_NOTE,
    recommendations,
  };

  // The snapshot must pass its own schema before it is stored; a failure here is a bug, not bad input.
  return { ok: true, report: publicReportSchema.parse(report) };
}

/** A short, data-driven summary: the largest savings first, each with what has to be true for it to hold. */
function finalRecommendations(
  strategies: PublicReport["strategies"],
  lines: PublicReport["lines"],
): string[] {
  const ranked = strategies.filter((item) => item.monthlySaving > 0.005).sort((a, b) => b.monthlySaving - a.monthlySaving);
  if (ranked.length === 0) {
    return [
      "With these settings, no strategy lowers the bill. Your current setup is already the cheapest one we can back with published prices and benchmarks.",
    ];
  }
  const advice: string[] = [];
  for (const item of ranked.slice(0, 4)) {
    const amount = `${formatUsd(item.monthlySaving)} a month (${formatUsd(item.annualSaving)} a year)`;
    switch (item.id) {
      case "model": {
        const moves = lines.filter((line) => line.switchTo).map((line) => `${line.switchTo!.provider} ${line.switchTo!.name} in place of ${line.model}`);
        advice.push(`Model switching, about ${amount}: test ${moves.slice(0, 2).join(", and ")} on a sample of your own prompts before moving traffic.`);
        break;
      }
      case "caching":
        advice.push(`Prompt caching, about ${amount}: mark the repeated part of each prompt as cacheable. It rests on published cache prices.`);
        break;
      case "batch":
        advice.push(`Batch processing, about ${amount}: move requests that can wait up to 24 hours to the batch API.`);
        break;
      case "routing":
        advice.push(`Routing, about ${amount}: an estimate based on an assumed share of simple requests. Measure that share on your own traffic first.`);
        break;
      case "tokens":
        advice.push(`Token reduction, about ${amount}: an estimate based on assumed trims. Shorten prompts and cap answers, then check quality.`);
        break;
    }
  }
  return advice;
}
