import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { eventsApi } from "./api";
import type { EventFilters, EventInput } from "./types";

export function useEvents(f: EventFilters) {
  return useQuery({
    queryKey: ["events", "list", f],
    queryFn: () => eventsApi.list(f),
    placeholderData: (previous) => previous,
  });
}

export function useEvent(slug: string) {
  return useQuery({ queryKey: ["events", "show", slug], queryFn: () => eventsApi.show(slug), retry: false });
}

export function useAdminEvents(f: EventFilters) {
  return useQuery({
    queryKey: ["events", "admin", "list", f],
    queryFn: () => eventsApi.adminList(f),
    placeholderData: (previous) => previous,
  });
}

/** `id` is undefined while creating an event. Refetching on focus would reset a half-filled form, so it's off. */
export function useAdminEvent(id: string | undefined) {
  return useQuery({
    queryKey: ["events", "admin", "show", id],
    queryFn: () => eventsApi.adminShow(id!),
    enabled: id !== undefined,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });
}

export function useSaveEvent(id: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: EventInput) => eventsApi.save(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["events"] }),
  });
}

export function useDeleteEvent(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => eventsApi.remove(id),
    // Only the lists: refetching the deleted event itself would be a 404.
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["events", "list"] });
      qc.invalidateQueries({ queryKey: ["events", "admin", "list"] });
    },
  });
}
