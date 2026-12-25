import { CalendarDays, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

import { Badge, Card } from "@/components/ui";
import { cn } from "@/lib/utils";

import { formatWhen, formatWhere } from "../lib";
import { EVENT_TYPES, type EventSummary } from "../types";

/** The event's banner, or a plain ANCC-coloured one with the event type. */
export function Banner({ event, className }: { event: EventSummary; className?: string }) {
  if (event.banner_url) {
    return <img src={event.banner_url} alt="" loading="lazy" className={cn("w-full object-cover", className)} />;
  }
  return (
    <div className={cn("grid w-full place-items-center bg-brand-slate font-mono text-sm text-brand", className)}>
      <span aria-hidden>$ ./{event.type.replace("_", "-")}</span>
    </div>
  );
}

export function EventCard({ event }: { event: EventSummary }) {
  const where = formatWhere(event);
  return (
    <Card className="group relative flex flex-col overflow-hidden transition-colors hover:border-accent">
      <Banner event={event} className="h-36" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Badge tone="accent" className="self-start">
          {EVENT_TYPES[event.type]}
        </Badge>
        <h3 className="font-semibold group-hover:text-accent">
          <Link to={`/events/${event.slug}`} className="after:absolute after:inset-0">
            {event.title}
          </Link>
        </h3>
        <p className="mt-auto flex items-start gap-2 text-sm text-muted">
          <CalendarDays size={14} className="mt-0.5 shrink-0" /> {formatWhen(event)}
        </p>
        {where && (
          <p className="flex items-start gap-2 text-sm text-muted">
            <MapPin size={14} className="mt-0.5 shrink-0" /> {where}
          </p>
        )}
      </div>
    </Card>
  );
}
