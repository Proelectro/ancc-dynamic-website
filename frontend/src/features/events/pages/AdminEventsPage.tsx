import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

import { Badge, buttonStyles, Card, PageHeader, Skeleton } from "@/components/ui";
import { formatIST } from "@/lib/utils";

import { FilterBar, Pager, useEventFilters } from "../components/Filters";
import { useAdminEvents } from "../hooks";
import { EVENT_TYPES } from "../types";

export function AdminEventsPage() {
  const filters = useEventFilters();
  const { q, type, page, update } = filters;
  const { data, isLoading, isError } = useAdminEvents({ q, type, page, page_size: 20 });

  return (
    <div>
      <PageHeader
        title="Event highlights"
        subtitle={data ? `${data.total} events` : " "}
        action={
          <Link to="/admin/events/new" className={buttonStyles()}>
            <Plus size={16} /> New event
          </Link>
        }
      />
      <FilterBar filters={filters} />
      {isLoading && <Skeleton className="h-40" />}
      {isError && <p className="text-sm text-danger">Couldn't load events. Please try again.</p>}
      {data && (
        <Card className="divide-y divide-border">
          {data.items.map((e) => (
            <div key={e.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <div className="min-w-0">
                <Link to={`/admin/events/${e.id}`} className="font-medium hover:text-accent">
                  {e.title}
                </Link>
                <p className="text-xs text-muted">
                  {EVENT_TYPES[e.type]} · {formatIST(e.starts_at)}
                </p>
              </div>
              {e.status === "draft" ? <Badge tone="warn">Draft</Badge> : <Badge>Published</Badge>}
            </div>
          ))}
          {data.items.length === 0 && <p className="px-4 py-10 text-center text-sm text-muted">No events here yet.</p>}
        </Card>
      )}
      {data && <Pager list={data} onPage={(p) => update({ page: String(p) })} />}
    </div>
  );
}
