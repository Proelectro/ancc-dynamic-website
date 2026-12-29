import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";

import { errorMessage, fieldErrors } from "@/api/client";
import { Button, Card, CardHeader, Field, Input, Select } from "@/components/ui";

import { useDeleteTeam, useSaveTeam } from "../hooks";
import { parseSheet, yearLabel } from "../lib";
import { GROUPS, type Member } from "../types";
import { TextArea } from "./TextArea";

const NEW_MEMBER: Member = {
  group: "executive",
  name: "",
  position: "",
  photo_url: "",
  linkedin_url: "",
  github: "",
  codeforces: "",
};

const EXTRAS = [
  ["photo_url", "Photo link", "A Google Drive share link works"],
  ["linkedin_url", "LinkedIn link", undefined],
  ["github", "GitHub username", undefined],
  ["codeforces", "Codeforces handle", undefined],
] as const;

function PasteBox({ onMembers }: { onMembers: (members: Member[]) => void }) {
  const [text, setText] = useState("");
  const fill = () => {
    const members = parseSheet(text);
    if (!members?.length) return toast.error("Copy the rows with their header row, including a Name column");
    onMembers(members);
    setText("");
    toast.success(`${members.length} members filled in. Check them, then save.`);
  };
  return (
    <details className="border-b border-border px-5 py-3.5">
      <summary className="cursor-pointer text-sm font-medium">Paste from a spreadsheet</summary>
      <div className="mt-3 space-y-3">
        <Field
          label="Rows, with the header row"
          htmlFor="paste"
          hint="Columns: Name, Position, Handle (Codeforces), GitHub, LinkedIn, Photo. Replaces the list below."
        >
          <TextArea id="paste" rows={5} value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
        <Button type="button" variant="secondary" size="sm" disabled={!text.trim()} onClick={fill}>
          Fill in the list
        </Button>
      </div>
    </details>
  );
}

/** One year's team. The list order is the order within each group on the page. */
export function TeamForm({
  year,
  members,
  problem,
  onDone,
}: {
  year: number;
  /** Why this year can't be saved, if it can't. */
  problem?: string;
  /** undefined while adding a new year */
  members?: Member[];
  onDone: (year?: number) => void;
}) {
  const save = useSaveTeam();
  const remove = useDeleteTeam();
  const { register, control, handleSubmit, setError, watch, formState } = useForm<{ members: Member[] }>({
    defaultValues: { members: members ?? [NEW_MEMBER] },
  });
  const rows = useFieldArray({ control, name: "members" });
  const message = problem ?? formState.errors.members?.message;

  const onSubmit = handleSubmit((values) =>
    save.mutate(
      { year, members: values.members },
      {
        onSuccess: () => {
          toast.success(`Team ${yearLabel(year)} saved`);
          onDone(year);
        },
        onError: (e) => {
          const text = fieldErrors(e).members;
          if (text) setError("members", { message: text });
          toast.error(text ?? errorMessage(e));
        },
      },
    ),
  );

  const onDelete = () => {
    if (!confirm(`Delete the whole ${yearLabel(year)} team? This can't be undone.`)) return;
    remove.mutate(year, {
      onSuccess: () => {
        toast.success(`Team ${yearLabel(year)} deleted`);
        onDone();
      },
      onError: (e) => toast.error(errorMessage(e)),
    });
  };

  return (
    <form onSubmit={onSubmit} noValidate>
      <Card>
        <CardHeader
          title={members ? `Team ${yearLabel(year)}` : "New team"}
          action={<span className="text-sm text-muted">{rows.fields.length} members</span>}
        />
        <PasteBox onMembers={rows.replace} />
        <ol className="divide-y divide-border">
          {rows.fields.map((f, i) => {
            const name = watch(`members.${i}.name`) || `member ${i + 1}`;
            return (
              <li key={f.id} className="space-y-2 px-5 py-3">
                <div className="grid gap-2 sm:grid-cols-3">
                  <Input aria-label={`Name ${i + 1}`} placeholder="Name" {...register(`members.${i}.name`)} />
                  <Input
                    aria-label={`Position ${i + 1}`}
                    placeholder="Position"
                    {...register(`members.${i}.position`)}
                  />
                  <Select aria-label={`Group ${i + 1}`} {...register(`members.${i}.group`)}>
                    {Object.entries(GROUPS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <details className="min-w-0 flex-1 basis-60 py-1">
                    <summary className="cursor-pointer text-sm text-muted">Photo and links</summary>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {EXTRAS.map(([key, label, hint]) => (
                        <Field key={key} label={label} htmlFor={`m${i}-${key}`} hint={hint}>
                          <Input id={`m${i}-${key}`} {...register(`members.${i}.${key}`)} />
                        </Field>
                      ))}
                    </div>
                  </details>
                  <div className="flex">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Move ${name} up`}
                      disabled={i === 0}
                      onClick={() => rows.move(i, i - 1)}
                    >
                      <ArrowUp size={14} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Move ${name} down`}
                      disabled={i === rows.fields.length - 1}
                      onClick={() => rows.move(i, i + 1)}
                    >
                      <ArrowDown size={14} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove ${name}`}
                      onClick={() => rows.remove(i)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="flex flex-wrap items-center gap-2 border-t border-border px-5 py-3.5">
          <Button type="button" variant="secondary" size="sm" onClick={() => rows.append(NEW_MEMBER)}>
            <Plus size={14} /> Add member
          </Button>
          {message && <p className="text-xs text-danger">{message}</p>}
        </div>
      </Card>
      <div className="mt-4 flex justify-between gap-2">
        {members ? (
          <Button type="button" variant="danger" disabled={remove.isPending} onClick={onDelete}>
            <Trash2 size={16} /> Delete year
          </Button>
        ) : (
          <Button type="button" variant="ghost" onClick={() => onDone()}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={save.isPending || problem !== undefined}>
          {save.isPending ? "Saving…" : "Save team"}
        </Button>
      </div>
    </form>
  );
}
