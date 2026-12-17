const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const count = new Intl.NumberFormat("en-US");

/** Invoice amounts always show cents. */
export const usd = (amount: number) => cents.format(amount);
export const usdWhole = (amount: number) => whole.format(amount);
export const num = (value: number) => count.format(value);
export const pct = (share: number) => `${Math.round(share * 100)}%`;
export const millions = (value: number) => `${count.format(Math.round(value / 100_000) / 10)}M`;
