import type { ReactNode } from "react";
import type { RouteObject } from "react-router-dom";

/*
 * Types and defineFeature() for feature modules. Kept separate from registry.ts on purpose: feature
 * modules import this file, and registry.ts imports the feature modules, so putting both in one file
 * would be a circular import (it crashes the app at startup).
 */

/** A link in the top navigation bar. Lower `order` comes first. */
export type TopNavItem = { to: string; label: string; order: number };

/** A link in the member or admin side menu. */
export type SideNavItem = {
  to: string;
  label: string;
  icon: ReactNode;
  order: number;
  /** Shows a "soon" badge until the feature is built. */
  soon?: boolean;
  /** Match the URL exactly (for index pages). */
  end?: boolean;
};

/** A card on the member dashboard, below the profile. */
export type DashboardCard = { id: string; order: number; element: ReactNode; wide?: boolean };

export interface FeatureModule {
  /** Folder name, e.g. "events". */
  id: string;
  /** Pages anyone can open (inside the public layout with the navbar and footer). */
  publicRoutes?: RouteObject[];
  /** Pages for logged-in users (member layout with the side menu). */
  memberRoutes?: RouteObject[];
  /**
   * Admin pages. Anyone with coordinator, icpc_admin or finance (or super_admin) gets in;
   * wrap pages in <RequireRole roles={[...]}> for stricter checks.
   */
  adminRoutes?: RouteObject[];
  topNav?: TopNavItem[];
  memberNav?: SideNavItem[];
  adminNav?: SideNavItem[];
  dashboardCards?: DashboardCard[];
}

/** Helper so module files get type checking: `export default defineFeature({ ... })`. */
export const defineFeature = (m: FeatureModule): FeatureModule => m;
