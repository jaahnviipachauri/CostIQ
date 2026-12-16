/** The single source for the product's name, wording and colours. Emails and preview images reuse it. */
export const BRAND = {
  name: "COSTIQ",
  category: "AI Cost Intelligence & LLM Optimisation Platform",
  tagline: "Spend Smarter. Infer Better.",
  headline: "Your AI bill is probably higher than it needs to be.",
  supporting: "Understand your AI spend. Find smarter models. Unlock hidden savings.",
  primaryCta: "Analyse My AI Spend",
  secondaryCta: "Explore How It Works",
  trust: "Free analysis. No account required. No email until you see your results.",
} as const;

/** Matches the tokens in globals.css, for places CSS cannot reach. */
export const BRAND_COLORS = {
  background: "#0B0D0F",
  text: "#F5F5F0",
  accent: "#B8E6C1",
} as const;

/** The mark on a 32-unit grid: an open C whose tail drops out as a smaller Q. */
export const MARK = {
  size: 32,
  ring: "M4 4H25V14H19.5V9.5H9.5V19.5H14V25H4Z",
  tail: { x: 18, y: 18, size: 10 },
} as const;
