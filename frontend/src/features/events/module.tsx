import { CalendarDays } from "lucide-react";
import type { ReactNode } from "react";

import { RequireRole } from "@/components/auth/guards";
import type { FeatureModule } from "@/features/registry";

import { AdminEventEditPage } from "./pages/AdminEventEditPage";
import { AdminEventsPage } from "./pages/AdminEventsPage";
import { EventDetailPage } from "./pages/EventDetailPage";
import { EventsPage } from "./pages/EventsPage";

const coordinators = (page: ReactNode) => <RequireRole roles={["coordinator"]}>{page}</RequireRole>;

export default {
  publicRoutes: [
    { path: "/events", element: <EventsPage /> },
    { path: "/events/:slug", element: <EventDetailPage /> },
  ],
  adminRoutes: [
    { path: "/admin/events", element: coordinators(<AdminEventsPage />) },
    { path: "/admin/events/new", element: coordinators(<AdminEventEditPage />) },
    { path: "/admin/events/:id", element: coordinators(<AdminEventEditPage />) },
  ],
  topNav: [{ to: "/events", label: "Events", order: 10 }],
  adminNav: [{ to: "/admin/events", label: "Events", icon: <CalendarDays size={16} />, order: 10 }],
} satisfies FeatureModule;
