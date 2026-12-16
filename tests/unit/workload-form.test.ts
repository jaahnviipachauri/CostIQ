import { describe, expect, it } from "vitest";
import { emptyLine, parseCount, parseDraft, validateLine, type FormLine } from "@/lib/workload/form";
import { workloadSchema } from "@/lib/workload/schema";

const knownModels = new Set(["gpt-6.2-sol", "claude-opus-5-5"]);

const filled: FormLine = {
  ...emptyLine("line-1", "gpt-6.2-sol"),
  requestsPerMonth: "50,000",
  inputTokens: "2k",
  outputTokens: "500",
  repeatedPrefixPercent: "40",
  batchablePercent: "0",
};

describe("parseCount", () => {
  it.each([
    ["50000", 50_000],
    ["50,000", 50_000],
    ["50k", 50_000],
    ["1.5M", 1_500_000],
    [" 200 ", 200],
  ])("reads %s", (text, value) => {
    expect(parseCount(text)).toBe(value);
  });

  it.each(["", "abc", "-5", "1.5", "5kk", "1,00"])("rejects %j", (text) => {
    expect(parseCount(text)).toBeNull();
  });
});

describe("validateLine", () => {
  it("turns a completed line into a workload the server accepts", () => {
    const result = validateLine(filled);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.line).toMatchObject({ requestsPerMonth: 50_000, inputTokens: 2_000, repeatedPrefixShare: 0.4 });
    expect(workloadSchema.safeParse([result.line]).success).toBe(true);
  });

  it("explains every missing or impossible value", () => {
    const result = validateLine({ ...filled, requestsPerMonth: "", inputTokens: "3m", batchablePercent: "101" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(["batchablePercent", "inputTokens", "requestsPerMonth"]);
  });

  it("allows zero output tokens but not zero requests", () => {
    expect(validateLine({ ...filled, outputTokens: "0" }).ok).toBe(true);
    expect(validateLine({ ...filled, requestsPerMonth: "0" }).ok).toBe(false);
  });
});

describe("parseDraft", () => {
  it("restores a saved draft exactly, including unfinished fields", () => {
    const draft = [filled, { ...emptyLine("line-2", "claude-opus-5-5"), inputTokens: "12" }];
    expect(parseDraft(JSON.stringify(draft), knownModels)).toEqual(draft);
  });

  it.each([
    ["nothing saved", null],
    ["broken JSON", "{oops"],
    ["the wrong shape", JSON.stringify({ lines: 1 })],
    ["an empty list", "[]"],
    ["a model we no longer list", JSON.stringify([{ ...filled, modelId: "retired-model" }])],
    ["an unknown task", JSON.stringify([{ ...filled, task: "poetry" }])],
    ["too many lines", JSON.stringify(Array(11).fill(filled))],
  ])("returns null for %s", (_name, raw) => {
    expect(parseDraft(raw, knownModels)).toBeNull();
  });
});
