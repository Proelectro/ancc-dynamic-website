import { ComingSoonPage } from "@/components/ComingSoon";
import type { FeatureModule } from "@/features/registry";

export default {
  publicRoutes: [
    {
      path: "/alumni",
      element: <ComingSoonPage title="Alumni" what="Where ANCC alumni are now, their stories, and how to reach out." />,
    },
  ],
  topNav: [{ to: "/alumni", label: "Alumni", order: 50 }],
} satisfies FeatureModule;
