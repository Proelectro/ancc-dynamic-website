import { Badge, Card } from "@/components/ui";

import { LEVEL_LABELS, type TopicItem } from "../types";
import { ResourceLinkItem } from "./ResourceLinkItem";

const LEVEL_BADGE_TONE = {
  beginner: "accent",
  intermediate: "warn",
  advanced: "neutral",
} as const;

export function TopicCard({ topic, showLevel = false }: { topic: TopicItem; showLevel?: boolean }) {
  return (
    <Card className="flex min-w-0 flex-col p-4">
      <div className="flex items-start justify-between gap-2">
        <h4 className="min-w-0 text-sm font-semibold text-fg">{topic.title}</h4>
        {showLevel && (
          <Badge tone={LEVEL_BADGE_TONE[topic.level]} className="shrink-0">
            {LEVEL_LABELS[topic.level]}
          </Badge>
        )}
      </div>
      <p className="mt-1.5 text-sm text-muted">{topic.description}</p>
      <div className="mt-3 flex flex-wrap gap-1.5 pt-1">
        {topic.links.map((link) => (
          <ResourceLinkItem key={link.external ? link.href : link.to} link={link} />
        ))}
      </div>
    </Card>
  );
}
