import { ArrowRight, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";

import type { ResourceLink } from "../types";

export function ResourceLinkItem({ link, className }: { link: ResourceLink; className?: string }) {
  const baseClass =
    "inline-flex max-w-full items-center gap-1.5 rounded-md border border-border bg-surface-2/60 px-2.5 py-1 text-xs font-medium text-fg transition-colors hover:border-accent/50 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noreferrer" className={cn(baseClass, className)}>
        <span className="truncate">{link.label}</span>
        <ExternalLink size={12} aria-hidden="true" className="shrink-0 text-muted" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }

  return (
    <Link to={link.to} className={cn(baseClass, className)}>
      <span className="truncate">{link.label}</span>
      <ArrowRight size={12} aria-hidden="true" className="shrink-0 text-muted" />
    </Link>
  );
}
