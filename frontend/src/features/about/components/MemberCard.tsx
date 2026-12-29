import { useState } from "react";

import { Card } from "@/components/ui";
import { initials } from "@/lib/utils";

import { imageUrl } from "../lib";
import type { Member } from "../types";

function Photo({ member }: { member: Member }) {
  const [failed, setFailed] = useState(false);
  const box = "h-16 w-16 shrink-0 rounded-full";
  if (!member.photo_url || failed) {
    return (
      <div aria-hidden className={`${box} grid place-items-center bg-accent-soft font-semibold text-accent`}>
        {initials(member.name)}
      </div>
    );
  }
  return (
    <img
      src={imageUrl(member.photo_url)}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${box} bg-surface-2 object-cover`}
    />
  );
}

export function MemberCard({ member }: { member: Member }) {
  const links = [
    ["LinkedIn", member.linkedin_url],
    ["GitHub", member.github && `https://github.com/${member.github}`],
    ["Codeforces", member.codeforces && `https://codeforces.com/profile/${member.codeforces}`],
  ].filter(([, url]) => url);
  return (
    <Card className="flex items-center gap-4 p-4">
      <Photo member={member} />
      <div className="min-w-0 text-sm [overflow-wrap:anywhere]">
        <p className="font-semibold">{member.name}</p>
        {member.position && <p className="text-muted">{member.position}</p>}
        <p className="mt-1 flex flex-wrap gap-x-3">
          {links.map(([label, url]) => (
            <a
              key={label}
              href={url!}
              target="_blank"
              rel="noreferrer"
              aria-label={`${member.name} on ${label}`}
              className="text-accent hover:underline"
            >
              {label}
            </a>
          ))}
        </p>
      </div>
    </Card>
  );
}
