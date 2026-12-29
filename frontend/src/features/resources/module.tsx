import type { FeatureModule } from "@/features/registry";

import { ResourcesPage } from "./pages/ResourcesPage";

export default {
  publicRoutes: [{ path: "/resources", element: <ResourcesPage /> }],
  topNav: [{ to: "/resources", label: "Resources", order: 20 }],
} satisfies FeatureModule;
