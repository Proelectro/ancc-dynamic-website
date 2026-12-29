import { ExternalLink, Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { errorMessage } from "@/api/client";
import { Button, buttonStyles, Input, PageHeader, Select, Spinner } from "@/components/ui";

import { ContentForm } from "../components/ContentForm";
import { TeamForm } from "../components/TeamForm";
import { useAdminAbout } from "../hooks";
import { yearLabel } from "../lib";

function TeamSection() {
  const [year, setYear] = useState<number>(); // undefined: the latest
  const [adding, setAdding] = useState<number>(); // the year being added
  const { data: page, isLoading, error } = useAdminAbout(year?.toString());
  if (isLoading) return <Spinner />;
  if (!page) return <p className="mt-10 text-sm text-danger">{errorMessage(error)}</p>;

  return (
    <section className="mt-10">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Team</h2>
        {adding !== undefined ? (
          <label className="flex items-center gap-2 text-sm">
            Term starts in
            <Input
              type="number"
              min={2000}
              max={2099}
              className="w-24"
              value={adding || ""}
              onChange={(e) => setAdding(Number(e.target.value))}
            />
          </label>
        ) : (
          <div className="flex gap-2">
            {page.year !== null && (
              <Select
                aria-label="Year"
                className="w-32"
                value={page.year}
                onChange={(e) => setYear(Number(e.target.value))}
              >
                {page.years.map((y) => (
                  <option key={y} value={y}>
                    {yearLabel(y)}
                  </option>
                ))}
              </Select>
            )}
            <Button
              type="button"
              variant="secondary"
              onClick={() => setAdding((page.years[0] ?? new Date().getFullYear() - 1) + 1)}
            >
              <Plus size={16} /> Add a year
            </Button>
          </div>
        )}
      </div>
      {adding !== undefined ? (
        <TeamForm
          key="new"
          year={adding}
          problem={
            adding < 2000 || adding > 2099
              ? "Enter a year like 2026"
              : page.years.includes(adding)
                ? `${yearLabel(adding)} already has a team. Cancel and pick it from the list to edit it.`
                : undefined
          }
          onDone={(saved) => {
            setAdding(undefined);
            if (saved) setYear(saved);
          }}
        />
      ) : page.year !== null ? (
        <TeamForm key={page.year} year={page.year} members={page.team} onDone={setYear} />
      ) : (
        <p className="text-sm text-muted">No team added yet.</p>
      )}
    </section>
  );
}

export function AdminAboutPage() {
  const { data: page, isLoading, error } = useAdminAbout();
  return (
    <div>
      <PageHeader
        title="About page"
        subtitle="Club text, contact links, sponsors and the team of each year"
        action={
          <Link to="/about" className={buttonStyles({ variant: "secondary" })}>
            View page <ExternalLink size={14} />
          </Link>
        }
      />
      {isLoading && <Spinner />}
      {error && <p className="text-sm text-danger">{errorMessage(error)}</p>}
      {page && (
        <>
          <ContentForm content={page} />
          <TeamSection />
        </>
      )}
    </div>
  );
}
