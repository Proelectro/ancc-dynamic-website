// TEMPLATE: copy this folder to src/features/<your-feature>/ (lowercase, no leading "_"); CONTRIBUTING.md explains the rest.
import { Sparkles } from "lucide-react";

import { ComingSoonCard, ComingSoonPage } from "@/components/ComingSoon";
import type { FeatureModule } from "@/features/registry";

export default {
  publicRoutes: [{ path: "/template", element: <ComingSoonPage title="Template" what="A public page." /> }],
  memberRoutes: [{ path: "/dashboard/template", element: <ComingSoonPage title="Template" what="A member page." /> }],
  adminRoutes: [{ path: "/admin/template", element: <ComingSoonPage title="Template" what="An admin page." /> }],
  topNav: [{ to: "/template", label: "Template", order: 99 }],
  memberNav: [{ to: "/dashboard/template", label: "Template", icon: <Sparkles size={16} />, order: 99 }],
  adminNav: [{ to: "/admin/template", label: "Template", icon: <Sparkles size={16} />, order: 99 }],
  dashboardCards: [
    {
      order: 99,
      element: <ComingSoonCard icon={<Sparkles size={16} />} title="Template" body="A dashboard card." />,
    },
  ],
} satisfies FeatureModule;
