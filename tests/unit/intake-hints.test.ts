import { describe, expect, it } from "vitest";
import { detectIntakeHints } from "@/lib/intake-hints";

describe("detectIntakeHints", () => {
  it("finds nothing in an empty or vague description", () => {
    expect(detectIntakeHints("")).toEqual({ provider: false, volume: false, tokens: false });
    expect(detectIntakeHints("We use AI for support")).toEqual({ provider: false, volume: false, tokens: false });
  });

  it("finds each entity in the sample description", () => {
    const text =
      "We run a customer support chatbot on GPT-6.3 Astra. It handles about 50,000 conversations a month. Each request sends around 1,500 input tokens.";
    expect(detectIntakeHints(text)).toEqual({ provider: true, volume: true, tokens: true });
  });

  it("recognises providers and model families by name, ignoring case", () => {
    expect(detectIntakeHints("claude sonnet").provider).toBe(true);
    expect(detectIntakeHints("Gemini flash").provider).toBe(true);
    expect(detectIntakeHints("served via Together AI").provider).toBe(true);
    expect(detectIntakeHints("a forgettable model").provider).toBe(false);
  });

  it("reads volumes written with k, M and per-day units", () => {
    expect(detectIntakeHints("20k requests per month").volume).toBe(true);
    expect(detectIntakeHints("1.5M calls a day").volume).toBe(true);
    expect(detectIntakeHints("300,000 invoices monthly").volume).toBe(true);
    expect(detectIntakeHints("20,000 questions a month").volume).toBe(true);
    expect(detectIntakeHints("about 400 tokens back").volume).toBe(false);
  });

  it("needs a number next to tokens", () => {
    expect(detectIntakeHints("6,000 input tokens").tokens).toBe(true);
    expect(detectIntakeHints("2k-token prompts").tokens).toBe(true);
    expect(detectIntakeHints("lots of tokens").tokens).toBe(false);
  });
});
