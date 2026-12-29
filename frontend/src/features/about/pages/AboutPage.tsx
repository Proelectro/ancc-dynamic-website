import { Mail } from "lucide-react";
import type { ReactNode } from "react";
import { useSearchParams } from "react-router-dom";

import { errorMessage } from "@/api/client";
import { Markdown } from "@/components/Markdown";
import { PageHeader, Select, Spinner } from "@/components/ui";

import { MemberCard } from "../components/MemberCard";
import { SponsorCard } from "../components/SponsorCard";
import { useAbout } from "../hooks";
import { yearLabel } from "../lib";
import { GROUPS, type AboutPageData } from "../types";

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-12">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Team({ page, onYear }: { page: AboutPageData; onYear: (year: string) => void }) {
  const picker = page.years.length > 1 && (
    <Select aria-label="Year" className="w-32" value={page.year ?? ""} onChange={(e) => onYear(e.target.value)}>
      {page.years.map((y) => (
        <option key={y} value={y}>
          {yearLabel(y)}
        </option>
      ))}
    </Select>
  );
  return (
    <Section title={`Team ${yearLabel(page.year!)}`} action={picker}>
      <div className="space-y-6">
        {Object.entries(GROUPS).map(([group, label]) => {
          const members = page.team.filter((m) => m.group === group);
          if (!members.length) return null;
          return (
            <div key={group}>
              <h3 className="mb-2 text-sm font-medium text-muted">{label}</h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {members.map((m, i) => (
                  <MemberCard key={`${page.year}-${i}`} member={m} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

export function AboutPage() {
  const [params, setParams] = useSearchParams();
  const { data: page, isLoading, error } = useAbout(params.get("year") ?? undefined);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader title="About ANCC" subtitle="Algorithm and Coding Club, IIT Delhi" />
      {isLoading && <Spinner />}
      {error && <p className="text-sm text-danger">{errorMessage(error, "Couldn't load this page.")}</p>}
      {page && (
        <>
          {page.body && (
            <div className="max-w-3xl">
              <Markdown>{page.body}</Markdown>
            </div>
          )}
          {page.sponsors.length > 0 && (
            <Section title={page.sponsors.length > 1 ? "Our sponsors" : "Our sponsor"}>
              <div className="space-y-3">
                {page.sponsors.map((s, i) => (
                  <SponsorCard key={i} sponsor={s} />
                ))}
              </div>
            </Section>
          )}
          {page.year !== null && (
            <Team page={page} onYear={(year) => setParams({ year }, { replace: true, preventScrollReset: true })} />
          )}
          {(page.contact_email || page.links.length > 0) && (
            <Section title="Contact">
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {page.contact_email && (
                  <a
                    href={`mailto:${page.contact_email}`}
                    className="inline-flex items-center gap-1.5 text-accent hover:underline"
                  >
                    <Mail size={14} /> {page.contact_email}
                  </a>
                )}
                {page.links.map((l, i) => (
                  <a key={i} href={l.url} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                    {l.label}
                  </a>
                ))}
              </div>
            </Section>
          )}
        </>
      )}
    </div>
  );
}
