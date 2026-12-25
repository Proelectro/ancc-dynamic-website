import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { Button, Input, Select } from "@/components/ui";

import { EVENT_TYPES, type EventList } from "../types";

/** Search, type and page, kept in the URL so a filtered view can be shared. */
// eslint-disable-next-line react-refresh/only-export-components
export function useEventFilters() {
  const [params, setParams] = useSearchParams();
  const update = (patch: Record<string, string>) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [k, v] of Object.entries(patch)) {
          if (v) next.set(k, v);
          else next.delete(k);
        }
        return next;
      },
      { replace: true },
    );
  return {
    q: params.get("q") ?? "",
    type: params.get("type") ?? "",
    page: Math.max(1, Number(params.get("page")) || 1),
    update,
  };
}

type Filters = ReturnType<typeof useEventFilters>;

export function FilterBar({ filters: { q, type, update } }: { filters: Filters }) {
  const [search, setSearch] = useState(q);
  useEffect(() => {
    const t = setTimeout(() => {
      if (search !== q) update({ q: search, page: "" });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <div className="mb-6 grid gap-2 sm:grid-cols-[1fr_200px]">
      <div className="relative">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <Input
          aria-label="Search events by title"
          placeholder="Search events"
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <Select aria-label="Filter by type" value={type} onChange={(e) => update({ type: e.target.value, page: "" })}>
        <option value="">All types</option>
        {Object.entries(EVENT_TYPES).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
    </div>
  );
}

/** Previous / next, hidden when everything fits on one page. */
export function Pager({ list, onPage }: { list: EventList; onPage: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(list.total / list.page_size));
  if (pages === 1 && list.page === 1) return null;
  return (
    <div className="mt-4 flex items-center justify-center gap-2 text-sm text-muted">
      <Button
        variant="ghost"
        size="sm"
        aria-label="Previous page"
        disabled={list.page <= 1}
        onClick={() => onPage(list.page - 1)}
      >
        <ChevronLeft size={16} />
      </Button>
      Page {list.page} of {pages}
      <Button
        variant="ghost"
        size="sm"
        aria-label="Next page"
        disabled={list.page >= pages}
        onClick={() => onPage(list.page + 1)}
      >
        <ChevronRight size={16} />
      </Button>
    </div>
  );
}
