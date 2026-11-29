import type { ReactNode } from "react";
import type { RouteObject } from "react-router-dom";

/*
 * Every src/features/<name>/module.tsx is found here (folders starting with "_" are skipped), so adding a
 * feature never means editing the router, the menus or the dashboard. A module default-exports
 * `{ ... } satisfies FeatureModule`, importing the type with `import type`: type imports disappear at build
 * time, so modules never import this file at runtime and there's no import cycle.
 */

/** A link in the top navigation bar. Lower `order` comes first. */
export type TopNavItem = { to: string; label: string; order: number };

/** A link in the member or admin side menu. `end`: match the URL exactly (for index pages). */
export type SideNavItem = { to: string; label: string; icon: ReactNode; order: number; end?: boolean };

/** A card on the member dashboard, below the profile. */
export type DashboardCard = { order: number; element: ReactNode; wide?: boolean };

export interface FeatureModule {
  /** Pages anyone can open (public layout with the navbar and footer). */
  publicRoutes?: RouteObject[];
  /** Pages for logged-in users (member layout with the side menu). */
  memberRoutes?: RouteObject[];
  /** Admin pages, open to ADMIN_ROLES (lib/roles.ts). Wrap a page in <RequireRole> for a stricter check. */
  adminRoutes?: RouteObject[];
  topNav?: TopNavItem[];
  memberNav?: SideNavItem[];
  adminNav?: SideNavItem[];
  dashboardCards?: DashboardCard[];
}

const found = import.meta.glob<{ default: FeatureModule }>("./*/module.tsx", { eager: true });

const features: FeatureModule[] = Object.keys(found)
  .filter((path) => !path.startsWith("./_"))
  .sort()
  .map((path) => found[path]!.default);

const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;

export const featureRoutes = {
  public: features.flatMap((f) => f.publicRoutes ?? []),
  member: features.flatMap((f) => f.memberRoutes ?? []),
  admin: features.flatMap((f) => f.adminRoutes ?? []),
};

export const topNav = features.flatMap((f) => f.topNav ?? []).sort(byOrder);
export const memberNav = features.flatMap((f) => f.memberNav ?? []).sort(byOrder);
export const adminNav = features.flatMap((f) => f.adminNav ?? []).sort(byOrder);
export const dashboardCards = features.flatMap((f) => f.dashboardCards ?? []).sort(byOrder);
