import { api } from "@/api/client";

import type { AuditFilterOptions, AuditList, AuditQuery } from "./types";

export const auditApi = {
  list: (query: AuditQuery, signal?: AbortSignal) =>
    api.get<AuditList>("/admin/audit", { params: query, signal }).then((r) => r.data),
  filters: (signal?: AbortSignal) =>
    api.get<AuditFilterOptions>("/admin/audit/filters", { signal }).then((r) => r.data),
};
