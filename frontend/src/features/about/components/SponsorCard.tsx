import { ExternalLink } from "lucide-react";

import { Markdown } from "@/components/Markdown";
import { buttonStyles, Card } from "@/components/ui";

import { imageUrl } from "../lib";
import type { Sponsor } from "../types";

export function SponsorCard({ sponsor }: { sponsor: Sponsor }) {
  return (
    <Card className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
      {sponsor.logo_url && (
        // Logos are drawn for white, and sponsors don't allow altering them, so no dark-mode version.
        <img
          src={imageUrl(sponsor.logo_url)}
          alt={`${sponsor.name} logo`}
          referrerPolicy="no-referrer"
          className="h-28 w-full rounded-lg bg-white object-contain p-3 sm:w-60 sm:shrink-0"
        />
      )}
      <div className="min-w-0 space-y-3 text-sm">
        <h3 className="text-base font-semibold">{sponsor.name}</h3>
        {sponsor.body && <Markdown>{sponsor.body}</Markdown>}
        {sponsor.website_url && (
          <a
            href={sponsor.website_url}
            target="_blank"
            rel="noreferrer"
            className={buttonStyles({ variant: "secondary", size: "sm" })}
          >
            Visit website <ExternalLink size={14} />
          </a>
        )}
      </div>
    </Card>
  );
}
