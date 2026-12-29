export const LEVELS = ["beginner", "intermediate", "advanced"] as const;

export type ResourceLevel = (typeof LEVELS)[number];

export const LEVEL_LABELS: Record<ResourceLevel, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const LEVEL_DESCRIPTIONS: Record<ResourceLevel, string> = {
  beginner: "Core techniques for reading constraints, processing arrays, and solving your first contest problems.",
  intermediate: "Standard graph algorithms, dynamic programming, and data structures used across rated contests.",
  advanced: "Specialized techniques for harder contest problems, regionals, and team competitions.",
};

export type ResourceLink =
  { label: string; href: string; external: true } | { label: string; to: string; external: false };

export interface StartStep {
  step: number;
  title: string;
  description: string;
  links: ResourceLink[];
}

export interface TopicItem {
  id: string;
  title: string;
  level: ResourceLevel;
  description: string;
  links: ResourceLink[];
}

export interface CuratedResource {
  title: string;
  description: string;
  href: string;
  kind: string;
}
