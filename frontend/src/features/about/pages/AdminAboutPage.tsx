import { ExternalLink, Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { errorMessage } from "@/api/client";
import { Button, buttonStyles, PageHeader, Select, Spinner } from "@/components/ui";

import { ContentForm } from "../components/ContentForm";
import { TeamForm } from "../components/TeamForm";
import { useAdminAbout } from "../hooks";
import { yearLabel } from "../lib";

function TeamSection() {
  const [year, setYear] = useState<number>(); // undefined: the latest
  const [adding, setAdding] = useState(false);
  const { data: page, isLoading, error } = useAdminAbout(year?.toString());
  if (isLoading) return <Spinner />;
  if (!page) return <p className="mt-10 text-sm text-danger">{errorMessage(error)}</p>;

  const newYear = page.years.length ? page.years[0]! + 1 : new Date().getFullYear();
  return (
    <section className="mt-10">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Team</h2>
        {!adding && (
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
            <Button type="button" variant="secondary" onClick={() => setAdding(true)}>
              <Plus size={16} /> Add {yearLabel(newYear)}
            </Button>
          </div>
        )}
      </div>
      {adding ? (
        <TeamForm
          key="new"
          year={newYear}
          onDone={(saved) => {
            setAdding(false);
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
