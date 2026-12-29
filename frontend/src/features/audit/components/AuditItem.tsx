import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

import { Card } from "@/components/ui";
import { formatIST } from "@/lib/utils";

import type { AuditEntry, JsonValue } from "../types";

function readable(value: string) {
  const words = value.replace(/[._-]+/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function fields(value: JsonValue): Record<string, JsonValue> {
  if (value === null) return {};
  return typeof value === "object" && !Array.isArray(value) ? value : { value };
}

function owns(value: object, key: string) {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function same(a: JsonValue | undefined, b: JsonValue | undefined): boolean {
  if (a === b) return true;
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => same(v, b[i]));
  }
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => owns(b, key) && same(a[key], b[key]));
}

function text(value: JsonValue | undefined) {
  if (value === undefined) return "—";
  return typeof value === "string" ? value : JSON.stringify(value, null, 2);
}

export function AuditItem({ entry }: { entry: AuditEntry }) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = `audit-${entry.id}`;
  const before = fields(entry.before);
  const after = fields(entry.after);
  const allFields = entry.before === null || entry.after === null;
  const changed = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter(
    (key) => allFields || !owns(before, key) || !owns(after, key) || !same(before[key], after[key]),
  );

  return (
    <Card className="min-w-0 overflow-hidden">
      <button
        type="button"
        className="flex w-full cursor-pointer items-start gap-3 p-4 text-left hover:bg-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
        aria-expanded={expanded}
        aria-controls={detailsId}
        onClick={() => setExpanded(!expanded)}
      >
        <span className="grid min-w-0 flex-1 gap-2 text-sm sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.4fr]">
          <span className="min-w-0">
            <time dateTime={entry.created_at} className="block text-xs text-muted">
              {formatIST(entry.created_at)} IST
            </time>
            <span className="mt-1 block font-medium [overflow-wrap:anywhere]">{readable(entry.action)}</span>
          </span>
          <span className="min-w-0 [overflow-wrap:anywhere]">
            {entry.actor ? (
              <>
                <span className="block">{entry.actor.name}</span>
                <span className="block font-mono text-xs text-muted">{entry.actor.kerberos_id}</span>
              </>
            ) : (
              <span className="text-muted">Unknown or system actor</span>
            )}
          </span>
          <span className="min-w-0 [overflow-wrap:anywhere]">
            <span className="block text-xs text-muted">{readable(entry.entity_type)}</span>
            <span className="block">{entry.entity_label ?? entry.entity_id}</span>
          </span>
        </span>
        {expanded ? (
          <ChevronUp size={18} className="shrink-0 text-muted" aria-hidden="true" />
        ) : (
          <ChevronDown size={18} className="shrink-0 text-muted" aria-hidden="true" />
        )}
      </button>
      <div id={detailsId} hidden={!expanded} className="border-t border-border">
        <dl className="space-y-1 bg-surface-2 px-4 py-3 text-xs text-muted [overflow-wrap:anywhere]">
          <div>
            <dt className="inline font-medium">Action: </dt>
            <dd className="inline">{entry.action}</dd>
          </div>
          <div>
            <dt className="inline font-medium">Entity ID: </dt>
            <dd className="inline">{entry.entity_id}</dd>
          </div>
          <div>
            <dt className="inline font-medium">IP: </dt>
            <dd className="inline">{entry.ip ?? "—"}</dd>
          </div>
        </dl>
        {changed.length ? (
          <table className="w-full table-fixed text-left text-xs sm:text-sm">
            <caption className="sr-only">Changed fields for {entry.action}</caption>
            <thead className="text-muted">
              <tr>
                <th scope="col" className="w-1/4 px-2 py-2 font-medium sm:px-4">
                  Field
                </th>
                <th scope="col" className="px-2 py-2 font-medium sm:px-4">
                  Before
                </th>
                <th scope="col" className="px-2 py-2 font-medium sm:px-4">
                  After
                </th>
              </tr>
            </thead>
            <tbody>
              {changed.map((key) => (
                <tr key={key} className="border-t border-border align-top">
                  <th scope="row" className="px-2 py-3 font-medium [overflow-wrap:anywhere] sm:px-4">
                    {readable(key)}
                  </th>
                  <td className="whitespace-pre-wrap px-2 py-3 [overflow-wrap:anywhere] sm:px-4">
                    {text(owns(before, key) ? before[key] : undefined)}
                  </td>
                  <td className="whitespace-pre-wrap px-2 py-3 [overflow-wrap:anywhere] sm:px-4">
                    {text(owns(after, key) ? after[key] : undefined)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="p-4 text-sm text-muted">No changed fields recorded.</p>
        )}
      </div>
    </Card>
  );
}
