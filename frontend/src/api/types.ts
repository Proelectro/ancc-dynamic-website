/* Response shapes of the PHP API (backend/src). `User` mirrors Users::out(). */

export interface User {
  id: string;
  kerberos_id: string;
  name: string;
  iitd_email: string;
  department: string | null;
  year_of_study: number | null;
  phone: string | null;
  alt_email: string | null;
  hostel: string | null;
  codeforces: string | null;
  codechef: string | null;
  is_active: boolean;
  /** Required profile fields that are still empty, e.g. ["phone", "hostel"]. */
  profile_missing: string[];
  roles: string[];
  last_login_at: string | null;
}

export interface UserList {
  items: User[];
  total: number;
  page: number;
  page_size: number;
}

/** Fields a member may edit. Empty string clears a field. */
export interface ProfileUpdate {
  phone?: string;
  alt_email?: string;
  hostel?: string;
  codeforces?: string;
  codechef?: string;
}

/** GET /config: what the app needs before anyone logs in. `dev_users` is empty unless AUTH_MODE=dev. */
export interface SiteConfig {
  auth_mode: "dev" | "iitd";
  hostels: string[];
  dev_users: { kerberos_id: string; name: string; roles: string[] }[];
}
