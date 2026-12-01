import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { adminApi, authApi, siteApi, userApi, type UserFilters } from "@/api/endpoints";
import type { User } from "@/api/types";

export const queryKeys = {
  config: ["config"] as const,
  me: ["me"] as const,
  adminUsers: (f: UserFilters) => ["admin", "users", f] as const,
  adminUser: (id: string) => ["admin", "user", id] as const,
};

export function useSiteConfig() {
  return useQuery({ queryKey: queryKeys.config, queryFn: siteApi.config, staleTime: Infinity });
}

/** The logged-in user, or null. Never throws for "not logged in". */
export function useMe() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: () => userApi.me().catch(() => null),
    staleTime: 60_000,
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: userApi.updateMe,
    onSuccess: (user) => qc.setQueryData(queryKeys.me, user),
  });
}

/**
 * Logs out, then leaves the page before clearing the cached user. Clearing first would make
 * the protected layout redirect to /login and unmount the caller mid-way.
 */
export function useLogout() {
  const qc = useQueryClient();
  return async (goTo: (path: string) => void) => {
    await authApi.logout().catch(() => undefined);
    goTo("/");
    qc.setQueryData(queryKeys.me, null);
    qc.removeQueries({ predicate: (q) => q.queryKey[0] !== "config" && q.queryKey[0] !== "me" });
  };
}

export function useAdminUsers(f: UserFilters) {
  return useQuery({ queryKey: queryKeys.adminUsers(f), queryFn: () => adminApi.users(f), placeholderData: (p) => p });
}

export function useAdminUser(id: string) {
  return useQuery({ queryKey: queryKeys.adminUser(id), queryFn: () => adminApi.user(id) });
}

/** After an admin change: put the new user in the cache and refetch user lists. */
function useAdminUserMutation<T>(id: string, mutationFn: (arg: T) => Promise<User>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (u: User) => {
      qc.setQueryData(queryKeys.adminUser(id), u);
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
    },
  });
}

export const useSetRoles = (id: string) => useAdminUserMutation(id, (roles: string[]) => adminApi.setRoles(id, roles));
export const useSetActive = (id: string) =>
  useAdminUserMutation(id, (active: boolean) => adminApi.setActive(id, active));
