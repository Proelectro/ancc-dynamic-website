import type { Group, Member } from "./types";

/** 2026 → "2026–27" */
export const yearLabel = (year: number) => `${year}–${String((year + 1) % 100).padStart(2, "0")}`;

/** A Google Drive share link opens a viewer page, not an image; its thumbnail address is the image. */
export function imageUrl(url: string) {
  const id = /^https:\/\/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*?id=)([\w-]+)/.exec(url)?.[1];
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w400` : url;
}

function guessGroup(position: string): Group {
  const p = position.toLowerCase();
  if (/faculty|prof/.test(p)) return "faculty";
  if (/overall|\boc\b/.test(p)) return "overall_coordinator";
  if (/\bctm\b|core/.test(p)) return "core_team";
  if (/coordinator/.test(p)) return "coordinator";
  if (/representative/.test(p)) return "representative";
  return "executive";
}

/** "https://github.com/abc/" or " abc " → "abc"; "NA" and "-" → null */
function handle(text: string) {
  const name = text
    .trim()
    .replace(/[?#].*$/, "")
    .replace(/\/+$/, "")
    .split("/")
    .pop()!;
  return /^(na|n\/a|-|)$/i.test(name) ? null : name;
}

function link(text: string) {
  const url = text.trim();
  if (!url.includes(".")) return null;
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

const COLUMNS: [keyof Member, RegExp][] = [
  ["photo_url", /photo|image|picture/i],
  ["linkedin_url", /linkedin/i],
  ["github", /github/i],
  ["codeforces", /codeforces|handle/i],
  ["position", /position|role|post/i],
  ["name", /name/i],
];

/**
 * Rows copied from a spreadsheet (tab-separated, first row is the header), as club teams are kept in one.
 * Returns null when there's no header with a Name column.
 */
export function parseSheet(text: string): Member[] | null {
  const [header, ...rows] = text.split(/\r?\n/).map((line) => line.split("\t"));
  const columns = header!.map((title) => COLUMNS.find(([, pattern]) => pattern.test(title))?.[0]);
  if (!columns.includes("name")) return null;
  return rows.flatMap((cells) => {
    const get = (key: keyof Member) => cells[columns.indexOf(key)]?.trim() ?? "";
    if (!get("name")) return [];
    return {
      group: guessGroup(get("position")),
      name: get("name"),
      position: get("position") || null,
      photo_url: link(get("photo_url")),
      linkedin_url: link(get("linkedin_url").replace(/\?.*$/, "")),
      github: handle(get("github")),
      codeforces: handle(get("codeforces")),
    };
  });
}
