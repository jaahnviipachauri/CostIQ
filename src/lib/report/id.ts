/** Lowercase letters and digits without 0, 1, l and o, so an ID read aloud or retyped is not misread. */
const ALPHABET = "23456789abcdefghijkmnpqrstuvwxyz";
export const REPORT_ID_LENGTH = 14;
const ID_PATTERN = new RegExp(`^[${ALPHABET}]{${REPORT_ID_LENGTH}}$`);

/** 14 characters from a 32-letter alphabet: 70 bits of randomness, so a report cannot be found by guessing. */
export function newReportId(random: (bytes: Uint8Array) => Uint8Array = (bytes) => crypto.getRandomValues(bytes)): string {
  const bytes = random(new Uint8Array(REPORT_ID_LENGTH));
  return Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join("");
}

export function isReportId(value: unknown): value is string {
  return typeof value === "string" && ID_PATTERN.test(value);
}

/** The reference printed on the report, such as CIQ-7K2M-9QXA. Derived from the ID, so it holds nothing else. */
export function reportReference(id: string): string {
  return `CIQ-${id.slice(0, 4)}-${id.slice(4, 8)}`.toUpperCase();
}
