import { api } from "@/api/client";

import type { EventFilters, EventFull, EventInput, EventList, EventPublic } from "./types";

const params = ({ type, q, ...rest }: EventFilters) => ({ ...rest, type: type || undefined, q: q || undefined });

export const eventsApi = {
  list: (f: EventFilters) => api.get<EventList>("/events", { params: params(f) }).then((r) => r.data),
  show: (slug: string) => api.get<EventPublic>(`/events/${encodeURIComponent(slug)}`).then((r) => r.data),

  adminList: (f: EventFilters) => api.get<EventList>("/admin/events", { params: params(f) }).then((r) => r.data),
  adminShow: (id: string) => api.get<EventFull>(`/admin/events/${id}`).then((r) => r.data),
  save: (id: string | undefined, body: EventInput) =>
    (id ? api.put<EventFull>(`/admin/events/${id}`, body) : api.post<EventFull>("/admin/events", body)).then(
      (r) => r.data,
    ),
  remove: (id: string) => api.delete(`/admin/events/${id}`),
};
