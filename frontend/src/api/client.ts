import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

/** The app's base URL: "/" locally, "/new/" on ancc.iitd.ac.in (VITE_BASE at build time). */
export const BASE = import.meta.env.BASE_URL;

export const api = axios.create({ baseURL: `${BASE}api/v1`, withCredentials: true });

// On a 401, refresh the session once (this rotates the refresh cookie), then retry the request.
// The refresh call uses plain axios, so a failed refresh never comes back through this interceptor.
let refreshing: Promise<boolean> | null = null;

function refreshOnce(): Promise<boolean> {
  refreshing ??= axios
    .post(`${BASE}api/v1/auth/refresh`, undefined, { withCredentials: true })
    .then(() => true)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;
  if (error.response?.status === 401 && config && !config._retried) {
    config._retried = true;
    if (await refreshOnce()) return api(config);
  }
  return Promise.reject(error);
});

/** One item of a 422 response: {"loc": ["body", "phone"], "msg": "..."}. */
type ErrorItem = { loc: string[]; msg: string };

function detailOf(err: unknown): unknown {
  return err instanceof AxiosError ? (err.response?.data as { detail?: unknown } | undefined)?.detail : undefined;
}

/** One readable message for an API error (`detail` is a string, or a 422 list). */
export function errorMessage(err: unknown, fallback = "Something went wrong"): string {
  const detail = detailOf(err);
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length) return (detail as ErrorItem[]).map((d) => d.msg).join(" · ");
  return fallback;
}

/** A 422's messages by field, e.g. { phone: "Enter a valid phone number (10–15 digits)" }. */
export function fieldErrors(err: unknown): Record<string, string> {
  const detail = detailOf(err);
  if (!Array.isArray(detail)) return {};
  return Object.fromEntries((detail as ErrorItem[]).map((d) => [d.loc[d.loc.length - 1], d.msg]));
}
