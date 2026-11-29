// Mirrors backend/src/Support/Roles.php. super_admin passes every check; everyone is a member.
export const GRANTABLE_ROLES = ["coordinator", "icpc_admin", "finance", "super_admin"] as const;
export type Role = "member" | (typeof GRANTABLE_ROLES)[number];

/** Roles that may open the admin area (Roles::ANY_ADMIN). */
export const ADMIN_ROLES: Role[] = ["coordinator", "icpc_admin", "finance"];

const LABELS: Record<Role, string> = {
  member: "Member",
  coordinator: "Coordinator",
  icpc_admin: "ICPC admin",
  finance: "Finance",
  super_admin: "Super admin",
};

export const ROLE_HELP: Record<(typeof GRANTABLE_ROLES)[number], string> = {
  coordinator: "Event highlights, results and photos",
  icpc_admin: "ICPC seasons, teams and registration on icpc.global",
  finance: "Prize and reimbursement status",
  super_admin: "Everything, plus roles, About page and audit log",
};

export const roleLabel = (role: string) => LABELS[role as Role] ?? role;

export function hasRole(userRoles: string[] | undefined, ...required: Role[]) {
  if (!userRoles) return false;
  if (userRoles.includes("super_admin") || required.includes("member")) return true;
  return required.some((r) => userRoles.includes(r));
}
