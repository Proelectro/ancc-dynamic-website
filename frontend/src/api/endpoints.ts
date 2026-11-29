import { api } from "./client";
import type { ProfileUpdate, SiteConfig, User, UserList } from "./types";

export const siteApi = {
  config: () => api.get<SiteConfig>("/config").then((r) => r.data),
};

export const authApi = {
  devLogin: (body: { kerberos_id: string; name?: string; roles?: string[] }) =>
    api.post<User>("/auth/dev-login", body).then((r) => r.data),
  logout: () => api.post("/auth/logout"),
};

export const userApi = {
  me: () => api.get<User>("/users/me").then((r) => r.data),
  updateMe: (body: ProfileUpdate) => api.patch<User>("/users/me", body).then((r) => r.data),
};

export type UserFilters = { q?: string; hostel?: string; role?: string; page?: number };

export const adminApi = {
  users: ({ q, hostel, role, page }: UserFilters) =>
    api
      .get<UserList>("/admin/users", {
        params: { q: q || undefined, hostel: hostel || undefined, role: role || undefined, page },
      })
      .then((r) => r.data),
  user: (id: string) => api.get<User>(`/admin/users/${id}`).then((r) => r.data),
  setRoles: (id: string, roles: string[]) => api.put<User>(`/admin/users/${id}/roles`, { roles }).then((r) => r.data),
  setActive: (id: string, is_active: boolean) =>
    api.patch<User>(`/admin/users/${id}`, { is_active }).then((r) => r.data),
};
