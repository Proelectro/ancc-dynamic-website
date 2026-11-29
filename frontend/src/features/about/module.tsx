import { ComingSoonPage } from "@/components/ComingSoon";
import type { FeatureModule } from "@/features/registry";

export default {
  publicRoutes: [
    {
      path: "/about",
      element: (
        <ComingSoonPage
          title="About ANCC"
          what="The club, our mission, the team by year, and our sponsor Jump Trading."
        />
      ),
    },
  ],
  topNav: [{ to: "/about", label: "About", order: 40 }],
} satisfies FeatureModule;
