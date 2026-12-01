import { ComingSoonPage } from "@/components/ComingSoon";
import type { FeatureModule } from "@/features/registry";

export default {
  publicRoutes: [
    {
      path: "/resources",
      element: (
        <ComingSoonPage
          title="Resources"
          what="Curated material to learn competitive programming: topics, problem sets and editorials."
        />
      ),
    },
  ],
  topNav: [{ to: "/resources", label: "Resources", order: 20 }],
} satisfies FeatureModule;
