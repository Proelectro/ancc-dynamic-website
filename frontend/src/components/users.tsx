import type { User } from "@/api/types";
import { Badge, InfoList } from "@/components/ui";
import { GRANTABLE_ROLES, ROLE_HELP, roleLabel } from "@/lib/roles";
import { cn } from "@/lib/utils";

/** A user's roles as badges; "Member" when they have none. */
export function RoleBadges({ roles }: { roles: string[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {roles.length === 0 ? (
        <Badge>Member</Badge>
      ) : (
        roles.map((r) => (
          <Badge key={r} tone="accent">
            {roleLabel(r)}
          </Badge>
        ))
      )}
    </div>
  );
}

/** Checkboxes for the grantable roles, with what each one allows. */
export function RolePicker({
  value,
  onChange,
  disabled,
}: {
  value: string[];
  onChange: (roles: string[]) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid gap-2">
      {GRANTABLE_ROLES.map((r) => {
        const on = value.includes(r);
        return (
          <label
            key={r}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3",
              on && "border-accent/50 bg-accent-soft/50",
              disabled && "cursor-default opacity-70",
            )}
          >
            <input
              type="checkbox"
              className="mt-0.5 accent-[var(--accent)]"
              checked={on}
              disabled={disabled}
              onChange={() => onChange(on ? value.filter((x) => x !== r) : [...value, r])}
            />
            <span>
              <span className="block text-sm font-medium">{roleLabel(r)}</span>
              <span className="block text-xs text-muted">{ROLE_HELP[r]}</span>
            </span>
          </label>
        );
      })}
    </div>
  );
}

/** A user's profile fields. Required fields that are empty show as "Not added". */
export function UserDetails({ user, className }: { user: User; className?: string }) {
  const required = (field: keyof User) =>
    user.profile_missing.includes(field) ? <span className="text-warn">Not added</span> : null;
  const mono = (v: string | null) => v && <span className="font-mono">{v}</span>;
  return (
    <InfoList
      className={className}
      items={[
        ["Kerberos ID", mono(user.kerberos_id)],
        ["Department", user.department],
        ["Year", user.year_of_study ? `Year ${user.year_of_study}` : null],
        ["Hostel", user.hostel ?? required("hostel")],
        ["Phone", user.phone ?? required("phone")],
        ["IITD email", user.iitd_email],
        ["Alt. email", user.alt_email],
        ["Codeforces", mono(user.codeforces)],
        ["CodeChef", mono(user.codechef)],
      ]}
    />
  );
}
