import type { EventResult, EventSummary } from "./types";

const DAY = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
const TIME = new Intl.DateTimeFormat("en-IN", { timeStyle: "short", timeZone: "Asia/Kolkata" });

/** "10 Jan 2030, 6:00 pm – 8:00 pm IST"; the end shows its date only when it's on another day. */
export function formatWhen({ starts_at, ends_at }: Pick<EventSummary, "starts_at" | "ends_at">) {
  const at = (iso: string) => [DAY.format(new Date(iso)), TIME.format(new Date(iso))] as const;
  const [startDay, startTime] = at(starts_at);
  if (!ends_at) return `${startDay}, ${startTime} IST`;
  const [endDay, endTime] = at(ends_at);
  return `${startDay}, ${startTime} – ${endDay === startDay ? "" : `${endDay}, `}${endTime} IST`;
}

const isOver = (e: EventSummary) => new Date(e.ends_at ?? e.starts_at) < new Date();

/** null for a past event whose venue we don't know. */
export function formatWhere(e: EventSummary) {
  return [e.is_online && "Online", e.venue].filter(Boolean).join(" · ") || (isOver(e) ? null : "Venue to be announced");
}

// <input type="datetime-local"> has no time zone. The editor always works in IST, whatever the computer is set to.
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export const toIstInput = (iso: string | null) =>
  iso ? new Date(new Date(iso).getTime() + IST_OFFSET_MS).toISOString().slice(0, 16) : "";

export const fromIstInput = (value: string) => (value ? `${value.slice(0, 16)}:00+05:30` : null);

export const resultsToText = (results: EventResult[]) => results.map((r) => `${r.position}. ${r.name}`).join("\n");

/** Reads "1. Team name" lines (also "1, Team" and rows pasted from a sheet). `bad` is the first line it can't read. */
export function parseResults(text: string): { results: EventResult[]; bad?: string } {
  const results: EventResult[] = [];
  for (const line of text.split("\n").map((l) => l.trim())) {
    if (!line) continue;
    const m = /^(\d{1,6})[.,):\s]\s*(.+)$/.exec(line);
    if (!m) return { results, bad: line };
    results.push({ position: Number(m[1]), name: m[2]! });
  }
  return { results };
}
