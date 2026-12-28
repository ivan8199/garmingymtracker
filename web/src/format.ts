export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** Reads "1:30" as minutes and seconds, and "90" as seconds. */
export function parseClock(text: string): number {
  const match = /^\s*(?:(\d+):)?(\d+)\s*$/.exec(text);
  return match ? Number(match[1] ?? 0) * 60 + Number(match[2]) : NaN;
}

/** Accepts a decimal comma and a trailing unit, such as "42,5 kg". */
export function parseNumber(text: string): number {
  const match = /^\s*(\d+(?:[.,]\d+)?)\s*(?:kg)?\s*$/i.exec(text);
  return match ? Number(match[1]!.replace(",", ".")) : NaN;
}

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
