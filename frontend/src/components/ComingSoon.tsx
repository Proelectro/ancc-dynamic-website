import { Construction } from "lucide-react";
import type { ReactNode } from "react";

import { Badge, Card, CardHeader } from "@/components/ui";
import { usePageTitle } from "@/hooks/usePageTitle";

/** Placeholder for a page whose feature isn't built yet. */
export function ComingSoon({ title, what }: { title: string; what: string }) {
  usePageTitle(title);
  return (
    <div className="rounded-xl border border-dashed border-border bg-surface px-6 py-14 text-center">
      <Construction className="mx-auto text-muted" size={28} />
      <h1 className="mt-3 text-lg font-semibold">{title}</h1>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted">{what}</p>
      <p className="mt-4 font-mono text-xs text-accent">coming soon</p>
    </div>
  );
}

/** ComingSoon with page margins, for public pages (which have no side menu). */
export function ComingSoonPage(props: { title: string; what: string }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <ComingSoon {...props} />
    </div>
  );
}

/** Placeholder card for the member dashboard. */
export function ComingSoonCard({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <Card>
      <CardHeader title={title} icon={icon} action={<Badge>Soon</Badge>} />
      <p className="px-5 py-4 text-sm text-muted">{body}</p>
    </Card>
  );
}
