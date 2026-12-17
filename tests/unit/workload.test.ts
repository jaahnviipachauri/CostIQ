import { describe, expect, it } from "vitest";
import { workloadSchema } from "@/lib/workload/schema";

const line = {
  id: "line-1",
  modelId: "gpt-6.2-sol",
  requestsPerMonth: 40_000,
  inputTokens: 2_000,
  outputTokens: 300,
  task: "chat",
  quality: "good-enough",
  repeatedPrefixShare: 0.5,
  batchableShare: 0,
  usesCaching: false,
  usesBatch: false,
};

describe("workloadSchema", () => {
  it("accepts a valid line", () => {
    expect(workloadSchema.safeParse([line]).success).toBe(true);
  });

  it.each([
    ["zero requests", { requestsPerMonth: 0 }],
    ["negative output tokens", { outputTokens: -1 }],
    ["a share above 100%", { repeatedPrefixShare: 1.1 }],
    ["a model we do not list", { modelId: "made-up-model" }],
    ["more than 2 million input tokens", { inputTokens: 2_000_001 }],
    ["a label over 60 characters", { label: "x".repeat(61) }],
  ])("rejects %s", (_name, change) => {
    expect(workloadSchema.safeParse([{ ...line, ...change }]).success).toBe(false);
  });

  it("rejects an empty workload and one with more than 10 lines", () => {
    expect(workloadSchema.safeParse([]).success).toBe(false);
    expect(workloadSchema.safeParse(Array(11).fill(line)).success).toBe(false);
  });
});
