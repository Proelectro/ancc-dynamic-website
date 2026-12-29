import { ScrollText } from "lucide-react";

import { RequireRole } from "@/components/auth/guards";
import type { FeatureModule } from "@/features/registry";

import { AuditPage } from "./pages/AuditPage";

export default {
  adminRoutes: [
    {
      path: "/admin/audit",
      element: (
        <RequireRole roles={["super_admin"]}>
          <AuditPage />
        </RequireRole>
      ),
    },
  ],
  adminNav: [{ to: "/admin/audit", label: "Audit log", icon: <ScrollText size={16} />, order: 90 }],
} satisfies FeatureModule;
