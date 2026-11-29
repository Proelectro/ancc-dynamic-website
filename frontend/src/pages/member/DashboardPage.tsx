import { AlertTriangle, Pencil, User as UserIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { RoleBadges, UserDetails } from "@/components/users";
import { buttonStyles, Card, CardHeader, PageHeader, Skeleton } from "@/components/ui";
import { dashboardCards } from "@/features/registry";
import { useMe } from "@/hooks/queries";
import { firstName, initials } from "@/lib/utils";

export function DashboardPage() {
  const { data: me, isLoading } = useMe();

  if (isLoading || !me) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-44 w-full" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title={`Hi, ${firstName(me.name)}`} subtitle="Everything about you and ANCC in one place." />

      {me.profile_missing.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warn/30 bg-warn-soft px-4 py-3 text-sm text-warn">
          <span className="flex items-center gap-2">
            <AlertTriangle size={16} /> Add your {me.profile_missing.join(" and ")} so coordinators can reach you.
          </span>
          <Link to="/profile" className="font-medium underline underline-offset-2">
            Complete profile
          </Link>
        </div>
      )}

      <Card>
        <CardHeader
          title="Profile"
          icon={<UserIcon size={16} />}
          action={
            <Link to="/profile" className={buttonStyles({ variant: "ghost", size: "sm" })}>
              <Pencil size={14} /> Edit
            </Link>
          }
        />
        <div className="flex flex-col gap-5 p-5 sm:flex-row">
          <div className="flex items-center gap-3 sm:w-56 sm:flex-col sm:items-start">
            <div className="grid h-14 w-14 place-items-center rounded-full bg-accent-soft font-mono text-lg font-semibold text-accent">
              {initials(me.name)}
            </div>
            <div>
              <p className="font-semibold">{me.name}</p>
              <div className="mt-1">
                <RoleBadges roles={me.roles} />
              </div>
            </div>
          </div>
          <UserDetails user={me} className="flex-1 grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3" />
        </div>
      </Card>

      {dashboardCards.length > 0 && (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {dashboardCards.map((c, i) => (
            <div key={i} className={c.wide ? "md:col-span-2" : undefined}>
              {c.element}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
