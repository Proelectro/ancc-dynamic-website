import { type FeatureModule } from "@/features/define";

export type { DashboardCard, FeatureModule, SideNavItem, TopNavItem } from "@/features/define";

/**
 * Finds every src/features/<name>/module.tsx (import.meta.glob), so adding or changing a feature never
 * means editing router.tsx, the menus or the dashboard. Folders starting with "_" are skipped.
 * Feature modules must import defineFeature from "@/features/define", never from this file.
 * Read these lists at render time (inside components), not at the top level of a module.
 */

const found = import.meta.glob<{ default: FeatureModule }>("./*/module.tsx", { eager: true });

export const features: FeatureModule[] = Object.entries(found)
  .filter(([path]) => !path.startsWith("./_"))
  .map(([, mod]) => mod.default)
  .sort((a, b) => a.id.localeCompare(b.id));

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
