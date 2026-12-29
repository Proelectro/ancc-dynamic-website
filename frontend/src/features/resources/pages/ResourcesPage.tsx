import { ArrowRight, BookOpen, CalendarDays, Compass, ExternalLink, Search, X } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";

import { Badge, Button, buttonStyles, Card, Input, PageHeader } from "@/components/ui";
import { cn } from "@/lib/utils";

import { ResourceLinkItem } from "../components/ResourceLinkItem";
import { TopicCard } from "../components/TopicCard";
import { PROBLEM_SETS, REFERENCES, START_STEPS, TOPICS } from "../data";
import { LEVEL_DESCRIPTIONS, LEVEL_LABELS, LEVELS, type CuratedResource, type ResourceLevel } from "../types";

function isLevel(value: string): value is ResourceLevel {
  return (LEVELS as readonly string[]).includes(value);
}

function ResourceCard({ item }: { item: CuratedResource }) {
  return (
    <a
      href={item.href}
      target="_blank"
      rel="noreferrer"
      className="group flex min-w-0 flex-col rounded-xl border border-border bg-surface p-4 transition-colors hover:border-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="min-w-0 text-sm font-semibold text-fg group-hover:text-accent">{item.title}</span>
        <ExternalLink size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-muted group-hover:text-accent" />
      </div>
      <p className="mt-1.5 flex-1 text-sm text-muted">{item.description}</p>
      <div className="mt-3">
        <Badge>{item.kind}</Badge>
      </div>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function ResourcesPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const rawLevel = params.get("level") ?? "";
  const activeLevel: ResourceLevel | "" = isLevel(rawLevel) ? rawLevel : "";
  const normalizedQuery = query.trim().toLowerCase();
  const hasFilters = normalizedQuery.length > 0 || activeLevel !== "";

  function updateParams(patch: { q?: string; level?: string }) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true });
  }

  function clearFilters() {
    setParams({}, { replace: true });
  }

  const filteredTopics = TOPICS.filter((topic) => {
    if (activeLevel && topic.level !== activeLevel) return false;
    if (!normalizedQuery) return true;
    return (
      topic.title.toLowerCase().includes(normalizedQuery) ||
      topic.description.toLowerCase().includes(normalizedQuery) ||
      topic.links.some((link) => link.label.toLowerCase().includes(normalizedQuery))
    );
  });

  const visibleLevels = activeLevel ? [activeLevel] : LEVELS;

  const groupedTopics = visibleLevels
    .map((level) => ({
      level,
      items: filteredTopics.filter((topic) => topic.level === level),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <PageHeader
        title="Resources"
        subtitle="Curated material for learning competitive programming: topics, problem sets, references, and editorials."
      />

      <div className="mb-8 rounded-xl border border-border bg-surface p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="resources-search" className="sr-only">
              Search topics, descriptions, and link titles
            </label>
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <Input
              id="resources-search"
              type="search"
              value={query}
              onChange={(e) => updateParams({ q: e.target.value })}
              placeholder="Search topics, descriptions, or links..."
              className="pl-9"
            />
          </div>

          <fieldset className="flex min-w-0 flex-wrap items-center gap-1.5">
            <legend className="sr-only">Filter topics by level</legend>
            <button
              type="button"
              aria-pressed={activeLevel === ""}
              onClick={() => updateParams({ level: "" })}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer",
                activeLevel === ""
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-surface text-muted hover:bg-surface-2 hover:text-fg",
              )}
            >
              All levels
            </button>
            {LEVELS.map((level) => {
              const selected = activeLevel === level;
              return (
                <button
                  key={level}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => updateParams({ level: selected ? "" : level })}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer",
                    selected
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-border bg-surface text-muted hover:bg-surface-2 hover:text-fg",
                  )}
                >
                  {LEVEL_LABELS[level]}
                </button>
              );
            })}
          </fieldset>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <p aria-live="polite">
            {hasFilters
              ? `Showing ${filteredTopics.length} of ${TOPICS.length} topics`
              : `${TOPICS.length} topics across ${LEVELS.length} levels`}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
            >
              <X size={13} aria-hidden="true" /> Clear filters
            </button>
          )}
        </div>
      </div>

      {!hasFilters && (
        <section aria-labelledby="start-here-heading" className="mb-12">
          <div className="mb-4 flex items-center gap-2">
            <Compass size={18} aria-hidden="true" className="text-accent" />
            <h2 id="start-here-heading" className="text-lg font-semibold tracking-tight">
              Start here
            </h2>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {START_STEPS.map((step) => (
              <li key={step.step} className="min-w-0">
                <Card className="flex h-full min-w-0 flex-col p-4">
                  <span className="font-mono text-xs font-semibold text-accent">
                    {String(step.step).padStart(2, "0")}
                  </span>
                  <h3 className="mt-1.5 text-sm font-semibold text-fg">{step.title}</h3>
                  <p className="mt-1.5 flex-1 text-sm text-muted">{step.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5 pt-1">
                    {step.links.map((link) => (
                      <ResourceLinkItem key={link.external ? link.href : link.to} link={link} />
                    ))}
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section aria-labelledby="topics-heading" className="mb-12">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen size={18} aria-hidden="true" className="text-accent" />
            <h2 id="topics-heading" className="text-lg font-semibold tracking-tight">
              Topics
            </h2>
          </div>
          {!hasFilters && <p className="text-xs text-muted">External links are marked with an arrow icon.</p>}
        </div>

        {groupedTopics.length === 0 ? (
          <Card className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-fg">No topics match your filters</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted">
              Try a shorter search term, switch to another level, or clear your filters to browse every topic.
            </p>
            <Button variant="secondary" size="sm" onClick={clearFilters} className="mt-4">
              Clear filters
            </Button>
          </Card>
        ) : (
          <div className="space-y-8">
            {groupedTopics.map((group) => (
              <div key={group.level}>
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-2">
                  <h3 className="text-base font-semibold text-fg">{LEVEL_LABELS[group.level]}</h3>
                  <p className="text-xs text-muted">{LEVEL_DESCRIPTIONS[group.level]}</p>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  {group.items.map((topic) => (
                    <TopicCard key={topic.id} topic={topic} showLevel={hasFilters && !activeLevel} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {!hasFilters && (
        <>
          <section aria-labelledby="problem-sets-heading" className="mb-12">
            <h2 id="problem-sets-heading" className="text-lg font-semibold tracking-tight">
              Problem sets and judges
            </h2>
            <p className="mt-1 text-sm text-muted">Standard archives and platforms for regular practice.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PROBLEM_SETS.map((item) => (
                <ResourceCard key={item.href} item={item} />
              ))}
            </div>
          </section>

          <section aria-labelledby="references-heading" className="mb-12">
            <h2 id="references-heading" className="text-lg font-semibold tracking-tight">
              References
            </h2>
            <p className="mt-1 text-sm text-muted">
              Handbooks, documentation, and libraries to keep open while solving.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {REFERENCES.map((item) => (
                <ResourceCard key={item.href} item={item} />
              ))}
            </div>
          </section>

          <section aria-labelledby="past-contests-heading">
            <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
                  <CalendarDays size={18} aria-hidden="true" />
                </div>
                <div>
                  <h2 id="past-contests-heading" className="text-base font-semibold text-fg">
                    Past ANCC contests and editorials
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    Club contests, results, and links to editorials are listed on the Events page.
                  </p>
                </div>
              </div>
              <Link
                to="/events"
                className={buttonStyles({ variant: "secondary", className: "shrink-0 self-start sm:self-center" })}
              >
                Browse events <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </Card>
          </section>
        </>
      )}
    </div>
  );
}
