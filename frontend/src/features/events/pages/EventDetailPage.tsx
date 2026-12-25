import { AxiosError } from "axios";
import { ArrowLeft, CalendarDays, ExternalLink, Images, Lock, MapPin, Trophy } from "lucide-react";
import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";

import { Badge, buttonStyles, Card, CardHeader, Spinner } from "@/components/ui";
import { cn, formatIST } from "@/lib/utils";
import { NotFoundPage } from "@/pages/public/ErrorPages";

import { Banner } from "../components/EventCard";
import { Markdown } from "../components/Markdown";
import { useEvent } from "../hooks";
import { formatWhen, formatWhere } from "../lib";
import { EVENT_TYPES, LINK_KINDS, type EventLink, type EventPublic, type EventResult } from "../types";

function LinkRow({ link }: { link: EventLink }) {
  const label = link.label ?? LINK_KINDS[link.kind];
  if (!link.url) {
    return (
      <li className="flex items-start gap-2 text-sm text-muted">
        <Lock size={14} className="mt-0.5 shrink-0" />
        <span>
          {label} <span className="block text-xs">Available from {formatIST(link.reveal_at)} IST</span>
        </span>
      </li>
    );
  }
  return (
    <li>
      <a href={link.url} target="_blank" rel="noreferrer" className="flex gap-2 text-sm text-accent hover:underline">
        <ExternalLink size={14} className="mt-0.5 shrink-0" /> {label}
      </a>
    </li>
  );
}

function Results({ results }: { results: EventResult[] }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader title="Results" icon={<Trophy size={16} />} />
      <table className="w-full text-sm">
        <thead className="sr-only">
          <tr>
            <th>Position</th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r, i) => (
            <tr key={i} className={cn("border-t border-border first:border-t-0", r.position <= 3 && "bg-accent-soft")}>
              <td className={cn("w-16 px-5 py-2.5 font-mono", r.position <= 3 && "font-semibold text-accent")}>
                {r.position}
              </td>
              <td className={cn("py-2.5 pr-5", r.position <= 3 && "font-medium")}>{r.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function TextSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function EventView({ event }: { event: EventPublic }) {
  const where = formatWhere(event);
  return (
    <article className="mx-auto max-w-5xl px-4 py-8">
      <Link to="/events" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
        <ArrowLeft size={14} /> All events
      </Link>
      {event.banner_url && <Banner event={event} className="mb-6 h-40 rounded-xl sm:h-64" />}

      <div className="flex gap-2">
        <Badge tone="accent">{EVENT_TYPES[event.type]}</Badge>
        {event.status === "draft" && <Badge tone="warn">Draft: only coordinators can see this</Badge>}
      </div>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{event.title}</h1>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_280px]">
        <aside className="space-y-4 lg:order-last">
          <Card className="space-y-3 p-5 text-sm">
            <p className="flex items-start gap-2">
              <CalendarDays size={16} className="mt-0.5 shrink-0 text-muted" /> {formatWhen(event)}
            </p>
            {where && (
              <p className="flex items-start gap-2">
                <MapPin size={16} className="mt-0.5 shrink-0 text-muted" /> {where}
              </p>
            )}
            {event.registration_open && (
              <div className="pt-1">
                <a
                  href={event.register_url!}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonStyles({ className: "w-full" })}
                >
                  Register <ExternalLink size={14} />
                </a>
                {event.registration_closes_at && (
                  <p className="mt-2 text-xs text-muted">Closes {formatIST(event.registration_closes_at)} IST</p>
                )}
              </div>
            )}
          </Card>
          {event.links.length > 0 && (
            <Card>
              <CardHeader title="Links" />
              <ul className="space-y-3 p-5">
                {event.links.map((l, i) => (
                  <LinkRow key={i} link={l} />
                ))}
              </ul>
            </Card>
          )}
          {event.album_url && (
            <a
              href={event.album_url}
              target="_blank"
              rel="noreferrer"
              className={buttonStyles({ variant: "secondary", className: "w-full" })}
            >
              <Images size={16} /> Open full album in Drive
            </a>
          )}
        </aside>

        <div className="min-w-0 space-y-8">
          {event.recap && (
            <TextSection title="How it went">
              <Markdown>{event.recap}</Markdown>
            </TextSection>
          )}
          {event.results.length > 0 && <Results results={event.results} />}
          {event.description && (
            <TextSection title="About the event">
              <Markdown>{event.description}</Markdown>
            </TextSection>
          )}
          {!event.recap && !event.description && event.results.length === 0 && (
            <p className="text-sm text-muted">No write-up for this event yet.</p>
          )}
        </div>
      </div>
    </article>
  );
}

export function EventDetailPage() {
  const { slug = "" } = useParams();
  const { data, error, isLoading } = useEvent(slug);
  if (isLoading) return <Spinner />;
  if (data) return <EventView event={data} />;
  if (error instanceof AxiosError && error.response?.status === 404) return <NotFoundPage />;
  return <p className="px-4 py-24 text-center text-muted">Couldn't load this event. Please try again.</p>;
}
