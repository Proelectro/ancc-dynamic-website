import { useQuery } from "@tanstack/react-query";

import { auditApi } from "./api";
import type { AuditQuery } from "./types";

export function useAudit(query: AuditQuery) {
  return useQuery({
    queryKey: ["audit", "list", query],
    queryFn: ({ signal }) => auditApi.list(query, signal),
    placeholderData: (previous) => previous,
    retry: false,
  });
}

export function useAuditFilters() {
  return useQuery({
    queryKey: ["audit", "filters"],
    queryFn: ({ signal }) => auditApi.filters(signal),
  });
}
