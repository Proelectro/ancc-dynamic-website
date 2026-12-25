import { ArrowLeft, ExternalLink, Plus, Trash2 } from "lucide-react";
import { forwardRef, type ComponentProps } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import { errorMessage, fieldErrors } from "@/api/client";
import { Button, buttonStyles, Card, CardHeader, Field, Input, PageHeader, Select, Spinner } from "@/components/ui";

import { useAdminEvent, useDeleteEvent, useSaveEvent } from "../hooks";
import { fromIstInput, parseResults, resultsToText, toIstInput } from "../lib";
import { EVENT_TYPES, LINK_KINDS, type EventFull, type EventInput, type EventType, type LinkKind } from "../types";

const TextArea = forwardRef<HTMLTextAreaElement, ComponentProps<"textarea">>((props, ref) => (
  <textarea
    ref={ref}
    className="w-full rounded-lg border border-border bg-surface px-3 py-2 font-mono text-sm text-fg placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
    {...props}
  />
));
TextArea.displayName = "TextArea";

/** Everything as the inputs hold it: times are IST "YYYY-MM-DDTHH:mm", results are one line each. */
interface FormValues {
  title: string;
  type: EventType;
  status: "draft" | "published";
  starts_at: string;
  ends_at: string;
  is_online: boolean;
  venue: string;
  banner_url: string;
  description: string;
  recap: string;
  register_url: string;
  registration_closes_at: string;
  album_url: string;
  links: { kind: LinkKind; label: string; url: string; reveal_at: string }[];
  results: string;
}

const toForm = (e?: EventFull): FormValues => ({
  title: e?.title ?? "",
  type: e?.type ?? "contest",
  status: e?.status ?? "draft",
  starts_at: toIstInput(e?.starts_at ?? null),
  ends_at: toIstInput(e?.ends_at ?? null),
  is_online: e?.is_online ?? false,
  venue: e?.venue ?? "",
  banner_url: e?.banner_url ?? "",
  description: e?.description ?? "",
  recap: e?.recap ?? "",
  register_url: e?.register_url ?? "",
  registration_closes_at: toIstInput(e?.registration_closes_at ?? null),
  album_url: e?.album_url ?? "",
  links: (e?.links ?? []).map((l) => ({
    kind: l.kind,
    label: l.label ?? "",
    url: l.url ?? "",
    reveal_at: toIstInput(l.reveal_at),
  })),
  results: resultsToText(e?.results ?? []),
});

const toInput = (v: FormValues, results: EventInput["results"]): EventInput => ({
  ...v,
  starts_at: fromIstInput(v.starts_at) ?? "",
  ends_at: fromIstInput(v.ends_at),
  registration_closes_at: fromIstInput(v.registration_closes_at),
  links: v.links.map((l) => ({ ...l, reveal_at: fromIstInput(l.reveal_at) })),
  results,
});

function DeleteButton({ event }: { event: EventFull }) {
  const remove = useDeleteEvent(event.id);
  const navigate = useNavigate();
  return (
    <Button
      type="button"
      variant="danger"
      disabled={remove.isPending}
      onClick={() => {
        if (!confirm(`Delete "${event.title}"? This can't be undone.`)) return;
        remove.mutate(undefined, {
          onSuccess: () => {
            toast.success("Event deleted");
            navigate("/admin/events");
          },
          onError: (e) => toast.error(errorMessage(e)),
        });
      }}
    >
      <Trash2 size={16} /> Delete
    </Button>
  );
}

function EventForm({ event }: { event?: EventFull }) {
  const save = useSaveEvent(event?.id);
  const navigate = useNavigate();
  // The API validates; its 422 messages are shown under the matching fields.
  const { register, control, handleSubmit, reset, setError, formState } = useForm<FormValues>({
    defaultValues: toForm(event),
  });
  const links = useFieldArray({ control, name: "links" });
  const err = formState.errors;

  const onSubmit = handleSubmit((values) => {
    const { results, bad } = parseResults(values.results);
    if (bad) return setError("results", { message: `Can't read "${bad}". Write it like "1. Team name".` });
    save.mutate(toInput(values, results), {
      onSuccess: (saved) => {
        toast.success("Event saved");
        reset(toForm(saved));
        if (!event) navigate(`/admin/events/${saved.id}`, { replace: true });
      },
      onError: (e) => {
        const fields = Object.entries(fieldErrors(e));
        for (const [field, message] of fields) setError(field as keyof FormValues, { message });
        toast.error(fields.length ? "Some fields need fixing" : errorMessage(e));
      },
    });
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Card className="space-y-4 p-5">
        <Field label="Title" htmlFor="title" error={err.title?.message}>
          <Input id="title" {...register("title")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Type" htmlFor="type" error={err.type?.message}>
            <Select id="type" {...register("type")}>
              {Object.entries(EVENT_TYPES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Status"
            htmlFor="status"
            hint="Drafts are visible to coordinators only"
            error={err.status?.message}
          >
            <Select id="status" {...register("status")}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </Select>
          </Field>
          <Field label="Starts (IST)" htmlFor="starts_at" error={err.starts_at?.message}>
            <Input id="starts_at" type="datetime-local" {...register("starts_at")} />
          </Field>
          <Field label="Ends (IST)" htmlFor="ends_at" hint="Optional" error={err.ends_at?.message}>
            <Input id="ends_at" type="datetime-local" {...register("ends_at")} />
          </Field>
          <Field label="Venue" htmlFor="venue" hint="Optional" error={err.venue?.message}>
            <Input id="venue" {...register("venue")} />
          </Field>
          <label className="flex items-center gap-2 text-sm sm:mt-6.5 sm:h-10 sm:self-start">
            <input type="checkbox" className="accent-accent" {...register("is_online")} /> Online event
          </label>
        </div>
        <Field label="Banner image link" htmlFor="banner_url" hint="Optional" error={err.banner_url?.message}>
          <Input id="banner_url" type="url" placeholder="https://" {...register("banner_url")} />
        </Field>
        <Field
          label="Description"
          htmlFor="description"
          hint="Markdown: ## heading, - list, **bold**, [text](https://link)"
          error={err.description?.message}
        >
          <TextArea id="description" rows={8} {...register("description")} />
        </Field>
      </Card>

      <Card>
        <CardHeader title="Registration" />
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Field
            label="Registration link"
            htmlFor="register_url"
            hint="Unstop, Google Form, ..."
            error={err.register_url?.message}
          >
            <Input id="register_url" type="url" placeholder="https://" {...register("register_url")} />
          </Field>
          <Field
            label="Closes (IST)"
            htmlFor="registration_closes_at"
            hint="Empty: open until the event is over"
            error={err.registration_closes_at?.message}
          >
            <Input id="registration_closes_at" type="datetime-local" {...register("registration_closes_at")} />
          </Field>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Links"
          action={
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => links.append({ kind: "contest", label: "", url: "", reveal_at: "" })}
            >
              <Plus size={14} /> Add link
            </Button>
          }
        />
        <div className="space-y-4 p-5">
          {links.fields.length === 0 && (
            <p className="text-sm text-muted">Contest page, meeting, slides, editorial or recording.</p>
          )}
          {links.fields.map((f, i) => (
            <div key={f.id} className="grid items-end gap-2 sm:grid-cols-2 xl:grid-cols-[120px_1fr_1.5fr_200px_40px]">
              <Field label="Type" htmlFor={`link-kind-${i}`}>
                <Select id={`link-kind-${i}`} {...register(`links.${i}.kind`)}>
                  {Object.entries(LINK_KINDS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Label (optional)" htmlFor={`link-label-${i}`}>
                <Input id={`link-label-${i}`} {...register(`links.${i}.label`)} />
              </Field>
              <Field label="Link" htmlFor={`link-url-${i}`}>
                <Input id={`link-url-${i}`} type="url" placeholder="https://" {...register(`links.${i}.url`)} />
              </Field>
              <Field label="Hidden until (IST)" htmlFor={`link-reveal-${i}`}>
                <Input id={`link-reveal-${i}`} type="datetime-local" {...register(`links.${i}.reveal_at`)} />
              </Field>
              <Button
                type="button"
                variant="ghost"
                className="px-0"
                aria-label={`Remove link ${i + 1}`}
                onClick={() => links.remove(i)}
              >
                <Trash2 size={16} />
              </Button>
            </div>
          ))}
          {err.links?.message && <p className="text-xs text-danger">{err.links.message}</p>}
        </div>
      </Card>

      <Card>
        <CardHeader title="After the event" />
        <div className="space-y-4 p-5">
          <Field
            label="Results"
            htmlFor="results"
            hint='One per line, like "1. Team name". You can paste two columns from a sheet.'
            error={err.results?.message}
          >
            <TextArea id="results" rows={5} {...register("results")} />
          </Field>
          <Field label="Recap" htmlFor="recap" hint="Markdown" error={err.recap?.message}>
            <TextArea id="recap" rows={6} {...register("recap")} />
          </Field>
          <Field label="Photo album link (Google Drive)" htmlFor="album_url" error={err.album_url?.message}>
            <Input id="album_url" type="url" placeholder="https://drive.google.com/..." {...register("album_url")} />
          </Field>
        </div>
      </Card>

      <div className="flex justify-between gap-2">
        {event ? <DeleteButton event={event} /> : <span />}
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Saving…" : "Save event"}
        </Button>
      </div>
    </form>
  );
}

export function AdminEventEditPage() {
  const { id } = useParams(); // undefined on /admin/events/new
  const { data: event, isLoading, error } = useAdminEvent(id);

  return (
    <div>
      <Link to="/admin/events" className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
        <ArrowLeft size={14} /> All events
      </Link>
      {isLoading && <Spinner />}
      {error && <p className="text-sm text-danger">{errorMessage(error)}</p>}
      {(!id || event) && (
        <>
          <PageHeader
            title={event?.title ?? "New event"}
            action={
              event && (
                <Link to={`/events/${event.slug}`} className={buttonStyles({ variant: "secondary" })}>
                  {event.status === "draft" ? "Preview" : "View page"} <ExternalLink size={14} />
                </Link>
              )
            }
          />
          <EventForm key={id ?? "new"} event={event} />
        </>
      )}
    </div>
  );
}
