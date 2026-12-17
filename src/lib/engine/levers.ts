/** One lever's effect, measured against the price with every earlier lever already applied. */
export interface LeverStep<Id extends string> {
  lever: Id;
  before: number;
  after: number;
  saving: number;
}

export interface LeverRun<Id extends string> {
  baseline: number;
  final: number;
  /** Levers that were applied, in order. Their savings add up to baseline − final. */
  steps: LeverStep<Id>[];
  /** Levers left out because they would have raised the cost, with the price they would have given. */
  raised: LeverStep<Id>[];
}

/**
 * Applies levers one at a time, in the order given, pricing the whole configuration after each one.
 * Each saving is the difference between consecutive prices, so overlapping levers are never counted twice:
 * a lever's saving is always what it adds on top of the levers before it.
 * A lever that would raise the cost is left out and reported, unless `keepCostlier` is set.
 */
export function applyInOrder<Id extends string>(
  order: readonly Id[],
  price: (applied: ReadonlySet<Id>) => number,
  { keepCostlier = false }: { keepCostlier?: boolean } = {},
): LeverRun<Id> {
  const applied = new Set<Id>();
  const baseline = price(applied);
  const steps: LeverStep<Id>[] = [];
  const raised: LeverStep<Id>[] = [];
  let current = baseline;
  for (const lever of order) {
    applied.add(lever);
    const next = price(applied);
    const step = { lever, before: current, after: next, saving: current - next };
    if (next > current + 1e-9 && !keepCostlier) {
      applied.delete(lever);
      raised.push(step);
      continue;
    }
    steps.push(step);
    current = next;
  }
  return { baseline, final: current, steps, raised };
}
