import { Gift } from "lucide-react";

import { ComingSoon, ComingSoonCard } from "@/components/ComingSoon";
import type { FeatureModule } from "@/features/registry";

export default {
  memberRoutes: [
    {
      path: "/dashboard/payouts",
      element: <ComingSoon title="Prizes & reimbursements" what="Track each prize and claim step by step." />,
    },
  ],
  adminRoutes: [
    {
      path: "/admin/finance",
      element: <ComingSoon title="Finance" what="Move prizes and reimbursements through their steps." />,
    },
  ],
  memberNav: [{ to: "/dashboard/payouts", label: "Prizes & reimb.", icon: <Gift size={16} />, order: 20 }],
  adminNav: [{ to: "/admin/finance", label: "Finance", icon: <Gift size={16} />, order: 20 }],
  dashboardCards: [
    {
      order: 20,
      element: (
        <ComingSoonCard
          icon={<Gift size={16} />}
          title="Prizes & reimbursements"
          body="Each prize or claim with its step: bank details → professor approval → accounts (≈21 days) → done."
        />
      ),
    },
  ],
} satisfies FeatureModule;
