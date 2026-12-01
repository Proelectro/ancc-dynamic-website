import { ScrollText } from "lucide-react";

import { ComingSoon } from "@/components/ComingSoon";
import type { FeatureModule } from "@/features/registry";

export default {
  adminRoutes: [
    { path: "/admin/audit", element: <ComingSoon title="Audit log" what="Every admin change, with before/after." /> },
  ],
  adminNav: [{ to: "/admin/audit", label: "Audit log", icon: <ScrollText size={16} />, order: 90 }],
} satisfies FeatureModule;
