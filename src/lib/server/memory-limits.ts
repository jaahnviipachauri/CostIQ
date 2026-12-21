import "server-only";

/**
 * In-memory limits. They protect one server process only: rate-limit.ts uses them as the fallback behind the
 * shared database count. The AI spending cap is still only here, which is why plain-English entry stays off on
 * the live site.
 */
export class SlidingWindowLimiter {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  take(key: string): boolean {
    const now = this.now();
    const recent = (this.hits.get(key) ?? []).filter((time) => now - time < this.windowMs);
    if (recent.length >= this.limit) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(now);
    this.hits.set(key, recent);
    return true;
  }
}

/** A spending cap in millionths of a dollar that resets at midnight UTC. */
export class DailyBudget {
  private day = "";
  private committed = 0;
  private readonly reservations = new Map<string, number>();
  private nextId = 0;

  constructor(
    private readonly capMicros: number,
    private readonly now: () => number = Date.now,
  ) {}

  private rollOver(): void {
    const today = new Date(this.now()).toISOString().slice(0, 10);
    if (today !== this.day) {
      this.day = today;
      this.committed = 0;
      this.reservations.clear();
    }
  }

  reserve(costMicros: number): string | null {
    this.rollOver();
    if (this.committed + costMicros > this.capMicros) return null;
    this.committed += costMicros;
    const id = `${this.day}:${(this.nextId += 1)}`;
    this.reservations.set(id, costMicros);
    return id;
  }

  settle(id: string, actualMicros: number): void {
    this.rollOver();
    const reserved = this.reservations.get(id);
    if (reserved === undefined) return;
    this.reservations.delete(id);
    this.committed += actualMicros - reserved;
  }
}
