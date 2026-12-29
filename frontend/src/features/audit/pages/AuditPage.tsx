import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { errorMessage } from "@/api/client";
import { Button, Card, Field, Input, PageHeader, Select, Spinner } from "@/components/ui";

import { AuditItem } from "../components/AuditItem";
import { useAudit, useAuditFilters } from "../hooks";
import type { AuditQuery } from "../types";

export function AuditPage() {
  const [params, setParams] = useSearchParams();
  const query: AuditQuery = {
    page: params.get("page") ?? "1",
    page_size: params.get("page_size") ?? "50",
    entity_type: params.get("entity_type") ?? "",
    actor: params.get("actor") ?? "",
    action: params.get("action") ?? "",
    from: params.get("from") ?? "",
    to: params.get("to") ?? "",
  };
  const [actor, setActor] = useState(query.actor);
  useEffect(() => setActor(query.actor), [query.actor]);
  useEffect(() => {
    if (actor === query.actor) return;
    const timer = setTimeout(() => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (actor) next.set("actor", actor);
          else next.delete("actor");
          next.set("page", "1");
          return next;
        },
        { replace: true },
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [actor, query.actor, setParams]);

  function update(patch: Partial<AuditQuery>) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(patch)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        if (!("page" in patch)) next.set("page", "1");
        return next;
      },
      { replace: true },
    );
  }

  const options = useAuditFilters();
  const { data, error, isPending, isFetching, refetch } = useAudit(query);
  const pages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;
  const entityTypes = [...new Set([...(options.data?.entity_types ?? []), query.entity_type].filter(Boolean))];
  const actions = [...new Set([...(options.data?.actions ?? []), query.action].filter(Boolean))];

  return (
    <div className="min-w-0 space-y-4">
      <PageHeader title="Audit log" subtitle="Admin changes and their before/after values. All times are IST." />
      <Card className="p-4">
        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 [&>div]:min-w-0">
          <Field label="Entity" htmlFor="audit-entity">
            <Select
              id="audit-entity"
              value={query.entity_type}
              onChange={(e) => update({ entity_type: e.target.value })}
            >
              <option value="">All entities</option>
              {entityTypes.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Actor" htmlFor="audit-actor">
            <Input
              id="audit-actor"
              value={actor}
              placeholder="Name or kerberos ID"
              onChange={(e) => setActor(e.target.value)}
            />
          </Field>
          <Field label="Action" htmlFor="audit-action">
            <Select id="audit-action" value={query.action} onChange={(e) => update({ action: e.target.value })}>
              <option value="">All actions</option>
              {actions.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="From (IST)" htmlFor="audit-from">
            <Input
              id="audit-from"
              type="date"
              className="min-w-0"
              value={query.from}
              onChange={(e) => update({ from: e.target.value })}
            />
          </Field>
          <Field label="To (IST, inclusive)" htmlFor="audit-to">
            <Input
              id="audit-to"
              type="date"
              className="min-w-0"
              value={query.to}
              onChange={(e) => update({ to: e.target.value })}
            />
          </Field>
          <Field label="Entries per page" htmlFor="audit-page-size">
            <Select
              id="audit-page-size"
              value={query.page_size}
              onChange={(e) => update({ page_size: e.target.value })}
            >
              {[...new Set(["25", "50", "100", query.page_size])].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-muted">Dates include the whole calendar day in Asia/Kolkata.</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setActor("");
              update({ entity_type: "", actor: "", action: "", from: "", to: "", page_size: "" });
            }}
          >
            Clear filters
          </Button>
        </div>
        {options.isPending && (
          <p role="status" className="mt-2 text-xs text-muted">
            Loading filter options…
          </p>
        )}
        {options.isError && (
          <div role="alert" className="mt-2 flex flex-wrap items-center gap-2 text-sm text-danger">
            <span>{errorMessage(options.error, "Could not load filter options")}</span>
            <Button type="button" variant="secondary" size="sm" onClick={() => void options.refetch()}>
              Retry options
            </Button>
          </div>
        )}
      </Card>

      {error ? (
        <Card className="space-y-3 p-4">
          <p role="alert" className="text-sm text-danger">
            {errorMessage(error, "Could not load the audit log")}
          </p>
          <Button type="button" variant="secondary" size="sm" onClick={() => void refetch()}>
            Retry
          </Button>
        </Card>
      ) : isPending ? (
        <Spinner />
      ) : data ? (
        <section aria-label="Audit entries" aria-busy={isFetching} className="min-w-0 space-y-3">
          <p role="status" className="text-sm text-muted">
            {data.total} {data.total === 1 ? "entry" : "entries"}
            {isFetching ? " · Updating…" : ""}
          </p>
          {data.items.length ? (
            data.items.map((entry) => <AuditItem key={entry.id} entry={entry} />)
          ) : (
            <Card className="p-6 text-center text-sm text-muted">No audit entries match these filters.</Card>
          )}
          <nav
            aria-label="Audit pagination"
            className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted"
          >
            <span>
              Page {data.page} of {pages}
            </span>
            <div className="flex gap-1">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                aria-label="Previous page"
                disabled={data.page <= 1 || isFetching}
                onClick={() => update({ page: String(data.page - 1) })}
              >
                <ChevronLeft size={16} aria-hidden="true" /> Previous
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                aria-label="Next page"
                disabled={data.page >= pages || isFetching}
                onClick={() => update({ page: String(data.page + 1) })}
              >
                Next <ChevronRight size={16} aria-hidden="true" />
              </Button>
            </div>
          </nav>
        </section>
      ) : null}
    </div>
  );
}
