import { api } from "@/api/client";

import type { AboutContent, AboutPageData, Member } from "./types";

export const aboutApi = {
  show: (year?: string) => api.get<AboutPageData>("/about", { params: { year } }).then((r) => r.data),
  adminShow: (year?: string) => api.get<AboutPageData>("/admin/about", { params: { year } }).then((r) => r.data),
  save: (body: AboutContent) => api.put<AboutContent>("/admin/about", body).then((r) => r.data),
  saveTeam: (year: number, members: Member[]) => api.put(`/admin/about/teams/${year}`, { members }),
  removeTeam: (year: number) => api.delete(`/admin/about/teams/${year}`),
};
