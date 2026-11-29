import { Trophy } from "lucide-react";

import { ComingSoon, ComingSoonCard } from "@/components/ComingSoon";
import type { FeatureModule } from "@/features/registry";

export default {
  memberRoutes: [
    {
      path: "/icpc",
      element: <ComingSoon title="ICPC" what="Team formation, your icpc.global details and the registration guide." />,
    },
  ],
  adminRoutes: [
    {
      path: "/admin/icpc",
      element: <ComingSoon title="ICPC admin" what="Seasons, teams, issues and the registration worksheet." />,
    },
  ],
  topNav: [{ to: "/icpc", label: "ICPC", order: 30 }],
  memberNav: [{ to: "/icpc", label: "ICPC", icon: <Trophy size={16} />, order: 30 }],
  adminNav: [{ to: "/admin/icpc", label: "ICPC", icon: <Trophy size={16} />, order: 30 }],
  dashboardCards: [
    {
      order: 30,
      element: (
        <ComingSoonCard
          icon={<Trophy size={16} />}
          title="ICPC team"
          body="Create a team, invite 2 teammates, fill your icpc.global details and follow your team's status."
        />
      ),
    },
  ],
} satisfies FeatureModule;
