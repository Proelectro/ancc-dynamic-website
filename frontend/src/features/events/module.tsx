import { CalendarDays } from "lucide-react";

import { ComingSoonPage } from "@/components/ComingSoon";
import type { FeatureModule } from "@/features/registry";

export default {
  publicRoutes: [
    {
      path: "/events",
      element: (
        <ComingSoonPage
          title="Events"
          what="Highlights from our contests and workshops: write-ups, results and photos, with a link to wherever registration happens."
        />
      ),
    },
  ],
  adminRoutes: [
    {
      path: "/admin/events",
      element: <ComingSoonPage title="Event highlights" what="Add write-ups, results and photo albums for events." />,
    },
  ],
  topNav: [{ to: "/events", label: "Events", order: 10 }],
  adminNav: [{ to: "/admin/events", label: "Events", icon: <CalendarDays size={16} />, order: 10 }],
} satisfies FeatureModule;
