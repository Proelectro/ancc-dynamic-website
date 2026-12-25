import type { ReactNode } from "react";

import { PageHeader, Skeleton } from "@/components/ui";

import { EventCard } from "../components/EventCard";
import { FilterBar, Pager, useEventFilters } from "../components/Filters";
import { useEvents } from "../hooks";

function Section({
  title,
  query,
  empty,
  children,
}: {
  title: string;
  query: ReturnType<typeof useEvents>;
  empty: string;
  children?: ReactNode;
}) {
  const { data, isLoading, isError } = query;
  return (
    <section className="mb-10">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {isError && <p className="text-sm text-danger">Couldn't load events. Please try again.</p>}
      {data?.items.length === 0 && <p className="text-sm text-muted">{empty}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading && [0, 1, 2].map((i) => <Skeleton key={i} className="h-72" />)}
        {data?.items.map((e) => (
          <EventCard key={e.id} event={e} />
        ))}
      </div>
      {children}
    </section>
  );
}

export function EventsPage() {
  const filters = useEventFilters();
  const { q, type, page, update } = filters;
  const upcoming = useEvents({ when: "upcoming", q, type, page_size: 100 });
  const past = useEvents({ when: "past", q, type, page });
  const filtered = Boolean(q || type);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader title="Events" subtitle="Contests, workshops and talks by ANCC, with results and write-ups." />
      <FilterBar filters={filters} />
      <Section
        title="Upcoming"
        query={upcoming}
        empty={filtered ? "No upcoming events match." : "Nothing scheduled right now. Check back soon."}
      />
      <Section title="Past" query={past} empty={filtered ? "No past events match." : "No past events yet."}>
        {past.data && <Pager list={past.data} onPage={(p) => update({ page: String(p) })} />}
      </Section>
    </div>
  );
}
