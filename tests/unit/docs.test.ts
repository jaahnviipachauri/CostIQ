import { describe, expect, it } from "vitest";
import { MODELS } from "@/lib/catalog/models";
import { renderModelTiers, renderPricingSources } from "../../scripts/render-catalog-docs";

describe("generated catalogue documents", () => {
  it("lists every price in the format the brief asks for", () => {
    const doc = renderPricingSources();
    expect(doc).toContain(
      "- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16",
    );
    expect(doc).toContain(
      "- Claude Haiku 5.5 prompt caching: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16",
    );
    for (const model of MODELS) expect(doc).toContain(`- ${model.name}: input $`);
  });

  it("shows evidence for every model in every task", () => {
    const doc = renderModelTiers();
    for (const model of MODELS) expect(doc.split(`| ${model.name} |`).length - 1).toBe(6);
  });
});
