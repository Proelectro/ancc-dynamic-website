import { ArrowLeft, ShieldCheck, UserX } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

import { errorMessage } from "@/api/client";
import { RolePicker, UserDetails } from "@/components/users";
import { Badge, Button, Card, CardHeader, PageHeader, Spinner } from "@/components/ui";
import { useAdminUser, useMe, useSetActive, useSetRoles } from "@/hooks/queries";
import { hasRole } from "@/lib/roles";
import { formatIST } from "@/lib/utils";

export function AdminUserDetailPage() {
  const { id = "" } = useParams();
  const { data: me } = useMe();
  const { data: user, isLoading } = useAdminUser(id);
  const setRoles = useSetRoles(id);
  const setActive = useSetActive(id);
  const [roles, setLocalRoles] = useState<string[]>([]);
  const canManage = hasRole(me?.roles, "super_admin");

  useEffect(() => {
    if (user) setLocalRoles(user.roles);
  }, [user]);

  if (isLoading || !user) return <Spinner />;
  const dirty = [...roles].sort().join() !== [...user.roles].sort().join();
  const onError = (e: unknown) => toast.error(errorMessage(e));

  return (
    <div>
      <Link to="/admin/users" className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
        <ArrowLeft size={14} /> All users
      </Link>
      <PageHeader
        title={user.name}
        subtitle={<span className="font-mono">last login {formatIST(user.last_login_at)}</span>}
        action={!user.is_active && <Badge tone="danger">Deactivated</Badge>}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Profile" />
          <UserDetails user={user} className="p-5 sm:grid-cols-2" />
        </Card>

        <Card>
          <CardHeader
            title="Roles"
            icon={<ShieldCheck size={16} />}
            action={!canManage && <span className="text-xs text-muted">Only super admins can change roles</span>}
          />
          <div className="space-y-2 p-5">
            <RolePicker value={roles} onChange={setLocalRoles} disabled={!canManage} />
            {canManage && (
              <div className="flex justify-end pt-2">
                <Button
                  disabled={!dirty || setRoles.isPending}
                  onClick={() => setRoles.mutate(roles, { onSuccess: () => toast.success("Roles updated"), onError })}
                >
                  Save roles
                </Button>
              </div>
            )}
          </div>
        </Card>

        {canManage && me?.id !== user.id && (
          <Card className="lg:col-span-2">
            <CardHeader title="Account" icon={<UserX size={16} />} />
            <div className="flex flex-wrap items-center justify-between gap-3 p-5 text-sm">
              <p className="text-muted">
                {user.is_active
                  ? "Deactivating bans this user from logging in. Their data is kept."
                  : "This user can't log in. Reactivate to restore access."}
              </p>
              <Button
                variant={user.is_active ? "danger" : "secondary"}
                disabled={setActive.isPending}
                onClick={() => {
                  if (user.is_active && !confirm(`Deactivate ${user.name}?`)) return;
                  setActive.mutate(!user.is_active, {
                    onSuccess: (u) => toast.success(u.is_active ? "User reactivated" : "User deactivated"),
                    onError,
                  });
                }}
              >
                {user.is_active ? "Deactivate" : "Reactivate"}
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
