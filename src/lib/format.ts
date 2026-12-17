const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Whole dollars from $100 up, cents below that. */
export function formatUsd(amount: number): string {
  return amount >= 100 || amount === 0 ? whole.format(amount) : cents.format(amount);
}

const precise = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumSignificantDigits: 3 });

/** For amounts that can be fractions of a cent, such as the cost of one request. */
export function formatUsdPrecise(amount: number): string {
  return amount >= 1 || amount === 0 ? formatUsd(amount) : precise.format(amount);
}

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const full = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** 75,000,000 becomes 75M. */
export function formatCompact(value: number): string {
  return compact.format(value);
}

export function formatWhole(value: number): string {
  return full.format(value);
}

export function formatDate(isoDate: string): string {
  return longDate.format(new Date(`${isoDate}T00:00:00Z`));
}
