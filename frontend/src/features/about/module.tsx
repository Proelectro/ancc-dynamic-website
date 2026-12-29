import { Info } from "lucide-react";

import { RequireRole } from "@/components/auth/guards";
import type { FeatureModule } from "@/features/registry";

import { AboutPage } from "./pages/AboutPage";
import { AdminAboutPage } from "./pages/AdminAboutPage";

export default {
  publicRoutes: [{ path: "/about", element: <AboutPage /> }],
  adminRoutes: [
    {
      path: "/admin/about",
      element: (
        <RequireRole roles={["super_admin"]}>
          <AdminAboutPage />
        </RequireRole>
      ),
    },
  ],
  topNav: [{ to: "/about", label: "About", order: 40 }],
  adminNav: [{ to: "/admin/about", label: "About page", icon: <Info size={16} />, order: 80 }],
} satisfies FeatureModule;
