export function normalizeTimestamp(value: string | number | Date | null | undefined): Date {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) throw new Error("Invalid timestamp");
    return new Date(value.getTime());
  }
  if (typeof value === "number") {
    const fromNumber = new Date(value);
    if (Number.isNaN(fromNumber.getTime())) throw new Error("Invalid timestamp");
    return fromNumber;
  }
  const parsed = new Date(value ?? "");
  if (Number.isNaN(parsed.getTime())) throw new Error("Invalid timestamp");
  return parsed;
}
