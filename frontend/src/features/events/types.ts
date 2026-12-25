/* Mirrors backend/src/Features/Events (Events::summary, full and publicView; EventInput for what can be saved). */

export const EVENT_TYPES = {
  contest: "Contest",
  workshop: "Workshop",
  talk: "Talk",
  hackathon: "Hackathon",
  lecture_series: "Lecture series",
  other: "Other",
} as const;
export type EventType = keyof typeof EVENT_TYPES;

export const LINK_KINDS = {
  contest: "Contest",
  meeting: "Meeting",
  slides: "Slides",
  editorial: "Editorial",
  recording: "Recording",
  other: "Link",
} as const;
export type LinkKind = keyof typeof LINK_KINDS;

export interface EventSummary {
  id: string;
  slug: string;
  title: string;
  type: EventType;
  status: "draft" | "published";
  starts_at: string;
  ends_at: string | null;
  is_online: boolean;
  venue: string | null;
  banner_url: string | null;
}

export interface EventLink {
  kind: LinkKind;
  label: string | null;
  /** null on the public page while the link is hidden (until `reveal_at`). */
  url: string | null;
  reveal_at: string | null;
}

export interface EventResult {
  position: number;
  name: string;
}

export interface EventFull extends EventSummary {
  description: string | null;
  recap: string | null;
  register_url: string | null;
  registration_closes_at: string | null;
  album_url: string | null;
  links: EventLink[];
  results: EventResult[];
}

export type EventPublic = EventFull & { registration_open: boolean };

export type EventInput = Omit<EventFull, "id" | "slug">;

export interface EventList {
  items: EventSummary[];
  total: number;
  page: number;
  page_size: number;
}

export type EventFilters = { when?: "upcoming" | "past"; type?: string; q?: string; page?: number; page_size?: number };
