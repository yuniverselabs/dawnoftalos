export type GeneratedType = "news" | "glossary" | "tools" | "tutorial";

export const generatedTypes: GeneratedType[] = ["news", "glossary", "tools", "tutorial"];

function utcDate(value: string): Date {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new Error(`Invalid UTC date: ${value}`);
  return date;
}

export function periodStart(type: GeneratedType, date: string): string | null {
  const day = utcDate(date);
  if (type === "news") return date;
  if (type === "glossary") {
    const weekday = day.getUTCDay();
    day.setUTCDate(day.getUTCDate() - (weekday === 0 ? 6 : weekday - 1));
    return day.toISOString().slice(0, 10);
  }
  if (type === "tutorial" && day.getUTCDate() < 15) return null;
  return `${date.slice(0, 7)}-01`;
}

export function isDue(type: GeneratedType, today: string, publishedDates: string[]): boolean {
  const start = periodStart(type, today);
  return start !== null && !publishedDates.some((date) => date >= start && date <= today);
}
