import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { aboutApi } from "./api";
import type { Member } from "./types";

export function useAbout(year?: string) {
  return useQuery({
    queryKey: ["about", "show", year],
    queryFn: () => aboutApi.show(year),
    placeholderData: (previous) => previous,
    retry: false,
  });
}

/** The forms start from this, so it is never served from an old cache or refetched while someone is typing. */
export function useAdminAbout(year?: string) {
  return useQuery({
    queryKey: ["about", "admin", year],
    queryFn: () => aboutApi.adminShow(year),
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });
}

function useAboutMutation<T>(mutationFn: (input: T) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => qc.invalidateQueries({ queryKey: ["about"] }) });
}

export const useSaveContent = () => useAboutMutation(aboutApi.save);
export const useSaveTeam = () =>
  useAboutMutation(({ year, members }: { year: number; members: Member[] }) => aboutApi.saveTeam(year, members));
export const useDeleteTeam = () => useAboutMutation(aboutApi.removeTeam);
