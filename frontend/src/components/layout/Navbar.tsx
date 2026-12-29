import { LayoutDashboard, LogOut, Shield, User as UserIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { AnccMark } from "@/components/brand/AnccMark";
import { buttonStyles } from "@/components/ui";
import { topNav } from "@/features/registry";
import { useLogout, useMe } from "@/hooks/queries";
import { ADMIN_ROLES, hasRole } from "@/lib/roles";
import { cn, firstName, initials } from "@/lib/utils";

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-3 text-fg" aria-label="ANCC home">
      <AnccMark className="h-5 w-auto" />
      <span className="hidden border-l border-border pl-3 font-mono text-xs text-muted sm:inline">IIT Delhi</span>
    </Link>
  );
}

export function Navbar() {
  const { data: me } = useMe();
  const logout = useLogout();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);

  // Escape, or a click or focus anywhere else, closes the menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menu.current?.querySelector("button")?.focus();
    };
    const onOutside = (e: Event) => {
      if (!menu.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-6">
          <Logo />
          <TopNav
            className="hidden items-center gap-1 sm:flex"
            link={(active) =>
              cn("rounded-md px-3 py-1.5 text-sm text-muted hover:text-fg", active && "text-fg font-medium")
            }
          />
        </div>

        {me ? (
          <div ref={menu} className="relative">
            <button
              onClick={() => setOpen((o) => !o)}
              className="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3 text-sm hover:bg-surface-2"
              aria-label={`Account menu for ${me.name}`}
              aria-expanded={open}
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-accent-soft font-mono text-xs font-semibold text-accent">
                {initials(me.name)}
              </span>
              <span className="hidden max-w-32 truncate sm:inline">{firstName(me.name)}</span>
            </button>
            {open && (
              <div
                className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-surface py-1 shadow-lg"
                onClick={() => setOpen(false)}
              >
                <div className="border-b border-border px-3 py-2">
                  <p className="truncate text-sm font-medium">{me.name}</p>
                  <p className="font-mono text-xs text-muted">{me.kerberos_id}</p>
                </div>
                <MenuLink to="/dashboard" icon={<LayoutDashboard size={15} />} label="Dashboard" />
                <MenuLink to="/profile" icon={<UserIcon size={15} />} label="Profile" />
                {hasRole(me.roles, ...ADMIN_ROLES) && (
                  <MenuLink to="/admin/users" icon={<Shield size={15} />} label="Admin" />
                )}
                <button
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-muted hover:bg-surface-2 hover:text-fg"
                  onClick={async () => {
                    await logout((path) => navigate(path, { replace: true }));
                    toast.success("Logged out");
                  }}
                >
                  <LogOut size={15} /> Log out
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link to="/login" className={buttonStyles({ size: "sm" })}>
            Log in
          </Link>
        )}
      </div>
      <TopNav
        className="flex gap-1 overflow-x-auto px-4 pb-2 sm:hidden"
        link={(active) => cn("rounded-md px-3 py-1 text-sm text-muted", active && "bg-surface-2 text-fg")}
      />
    </header>
  );
}

/** The features' top-level links (desktop row, or the scrolling row on phones). */
function TopNav({ className, link }: { className: string; link: (active: boolean) => string }) {
  return (
    <nav className={className}>
      {topNav.map((n) => (
        <NavLink key={n.to} to={n.to} className={({ isActive }) => link(isActive)}>
          {n.label}
        </NavLink>
      ))}
    </nav>
  );
}

function MenuLink({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <Link to={to} className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-surface-2">
      {icon} {label}
    </Link>
  );
}
