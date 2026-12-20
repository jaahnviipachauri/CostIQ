/** The single source for the product's name, wording and colours. Emails and preview images reuse it. */
export const BRAND = {
  name: "COSTIQ",
  category: "AI Cost Intelligence & LLM Optimisation Platform",
  tagline: "Spend Smarter. Infer Better.",
  headline: "Your AI spending. Under control.",
  /** The headline broken where it should break, for the line-by-line reveal. */
  headlineLines: ["Your AI spending.", "Under control."],
  supporting:
    "Understand your LLM API costs, compare models, uncover hidden inefficiencies and discover smarter ways to spend.",
  primaryCta: "Run cost audit",
  secondaryCta: "Run your own audit",
  trust: "Free analysis. No account required. No email until you see your results.",
} as const;

/** Matches the tokens in globals.css, for places CSS cannot reach. */
export const BRAND_COLORS = {
  background: "#111111",
  sheet: "#1B1B1B",
  border: "#34312E",
  text: "#F3F0E8",
  textSoft: "#A6A198",
  accent: "#E26A49",
} as const;

/**
 * Light colours for paper and email clients, where a dark page is unreliable: many mail apps invert or strip
 * dark backgrounds. The red is darker so white text on it passes contrast.
 */
export const PRINT_COLORS = {
  background: "#FAF8F4",
  border: "#D4CCC0",
  text: "#141413",
  textSoft: "#5A564F",
  accent: "#C82A14",
} as const;

/** The mark on a 32-unit grid: an open C whose tail drops out as a smaller Q. */
export const MARK = {
  size: 32,
  ring: "M4 4H25V14H19.5V9.5H9.5V19.5H14V25H4Z",
  tail: { x: 18, y: 18, size: 10 },
} as const;
