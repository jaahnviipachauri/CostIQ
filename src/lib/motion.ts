/**
 * COSTIQ motion physics: a thermal printer, an auditor's red pen, heavy matte paper.
 * Crisp, stepped, no bounce and no blur. Tune timings here; components import these names.
 */
export const EASE_MECHANICAL = [0.22, 1, 0.36, 1] as const;
export const EASE_STAMP_IMPACT = [0.55, 0, 1, 0.45] as const;
export const EASE_THERMAL = [0.25, 0.1, 0.25, 1] as const;
export const SPRING_PAPERCLIP = { type: "spring", stiffness: 180, damping: 16, mass: 0.9 } as const;

/** Durations in seconds. */
export const DURATION = {
  digit: 0.28,
  stub: 0.2,
  stampDrop: 0.16,
  stampRecoil: 0.08,
  barcodeWipe: 0.42,
  /** The barcode starts after the stamp's 240ms strike plus a 180ms pause. */
  barcodeDelay: 0.42,
  snip: 0.22,
  shear: 0.36,
  recalc: 0.26,
  patch: 0.18,
  patchStagger: 0.03,
  ruler: 0.12,
} as const;

/** Red-pen marks draw between these scroll positions of their row. */
export const PEN_SCROLL_OFFSET: ["start 85%", "center 45%"] = ["start 85%", "center 45%"];

/** Desktop only: the reading gauge and the memo swing. */
export const DESKTOP_QUERY = "(min-width: 1024px)";
/** Desktop pointer devices only: the table ruler. */
export const HOVER_QUERY = "(hover: hover) and (min-width: 1024px)";

/**
 * The product-wide timing scale, in seconds, for the workbench, results and report. The landing page's
 * invoice theatre keeps its own DURATION table above. CSS uses the same values as --dur-* custom properties.
 */
export const TIMING = {
  micro: 0.16,
  press: 0.18,
  enter: 0.45,
  reveal: 0.6,
  complex: 0.65,
  stagger: 0.06,
} as const;
