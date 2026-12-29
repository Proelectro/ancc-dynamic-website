/** In display order. */
export const GROUPS = {
  faculty: "Faculty in-charge",
  overall_coordinator: "Overall coordinators",
  core_team: "Core team",
  coordinator: "Coordinators",
  executive: "Executives",
  representative: "Representatives",
} as const;
export type Group = keyof typeof GROUPS;

export interface Member {
  group: Group;
  name: string;
  position: string | null;
  photo_url: string | null;
  linkedin_url: string | null;
  github: string | null;
  codeforces: string | null;
}

export interface Sponsor {
  name: string;
  logo_url: string | null;
  body: string | null;
  website_url: string | null;
  /** Last day (YYYY-MM-DD, IST) the sponsor is on the public page. */
  show_until: string | null;
}

export interface AboutContent {
  body: string | null;
  /** "club [at] example [dot] com" on the public page, to keep scrapers away; the real address in the editor. */
  contact_email: string | null;
  links: { label: string; url: string }[];
  sponsors: Sponsor[];
}

export interface AboutPageData extends AboutContent {
  /** Newest first. 2026 means 2026-27. */
  years: number[];
  year: number | null;
  team: Member[];
}
