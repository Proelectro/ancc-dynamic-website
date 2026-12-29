import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";

import { errorMessage, fieldErrors } from "@/api/client";
import { Button, Card, CardHeader, Field, Input } from "@/components/ui";

import { useSaveContent } from "../hooks";
import type { AboutContent } from "../types";
import { TextArea } from "./TextArea";

const NEW_SPONSOR = { name: "", logo_url: "", body: "", website_url: "", show_until: "" };

/** The API validates; its 422 messages are shown under the matching fields. Empty inputs are saved as null. */
export function ContentForm({ content }: { content: AboutContent }) {
  const save = useSaveContent();
  const { register, control, handleSubmit, setError, formState } = useForm<AboutContent>({
    defaultValues: {
      body: content.body,
      contact_email: content.contact_email,
      links: content.links,
      sponsors: content.sponsors,
    },
  });
  const links = useFieldArray({ control, name: "links" });
  const sponsors = useFieldArray({ control, name: "sponsors" });
  const err = formState.errors;

  const onSubmit = handleSubmit((values) =>
    save.mutate(values, {
      onSuccess: () => toast.success("About page saved"),
      onError: (e) => {
        const fields = Object.entries(fieldErrors(e));
        for (const [field, message] of fields) setError(field as keyof AboutContent, { message });
        toast.error(fields.length ? "Some fields need fixing" : errorMessage(e));
      },
    }),
  );

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Card>
        <CardHeader title="Text and contact" />
        <div className="space-y-4 p-5">
          <Field
            label="About the club"
            htmlFor="body"
            hint="Markdown: ## heading, - list, **bold**, [text](https://link)"
            error={err.body?.message}
          >
            <TextArea id="body" rows={12} {...register("body")} />
          </Field>
          <Field label="Contact email" htmlFor="contact_email" error={err.contact_email?.message}>
            <Input id="contact_email" type="email" {...register("contact_email")} />
          </Field>
          <fieldset className="space-y-2">
            <legend className="mb-1.5 text-sm font-medium">Links</legend>
            {links.fields.map((f, i) => (
              <div key={f.id} className="flex gap-2">
                <Input
                  aria-label={`Link ${i + 1} label`}
                  placeholder="Instagram"
                  className="w-1/3"
                  {...register(`links.${i}.label`)}
                />
                <Input
                  aria-label={`Link ${i + 1} address`}
                  type="url"
                  placeholder="https://"
                  {...register(`links.${i}.url`)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  aria-label={`Remove link ${i + 1}`}
                  onClick={() => links.remove(i)}
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            ))}
            {err.links?.message && <p className="text-xs text-danger">{err.links.message}</p>}
            <Button type="button" variant="secondary" size="sm" onClick={() => links.append({ label: "", url: "" })}>
              <Plus size={14} /> Add link
            </Button>
          </fieldset>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Sponsors"
          action={
            <Button type="button" variant="secondary" size="sm" onClick={() => sponsors.append(NEW_SPONSOR)}>
              <Plus size={14} /> Add sponsor
            </Button>
          }
        />
        <div className="divide-y divide-border">
          {err.sponsors?.message && <p className="px-5 py-3 text-xs text-danger">{err.sponsors.message}</p>}
          {sponsors.fields.length === 0 && <p className="p-5 text-sm text-muted">No sponsors.</p>}
          {sponsors.fields.map((f, i) => (
            <div key={f.id} className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name" htmlFor={`s${i}-name`}>
                  <Input id={`s${i}-name`} {...register(`sponsors.${i}.name`)} />
                </Field>
                <Field label="Website or careers link" htmlFor={`s${i}-web`}>
                  <Input
                    id={`s${i}-web`}
                    type="url"
                    placeholder="https://"
                    {...register(`sponsors.${i}.website_url`)}
                  />
                </Field>
                <Field label="Logo image link" htmlFor={`s${i}-logo`} hint="Use the sponsor's original file, unaltered">
                  <Input id={`s${i}-logo`} type="url" placeholder="https://" {...register(`sponsors.${i}.logo_url`)} />
                </Field>
                <Field
                  label="Show until"
                  htmlFor={`s${i}-until`}
                  hint="Last day on the page, e.g. when the logo agreement ends"
                >
                  <Input id={`s${i}-until`} type="date" {...register(`sponsors.${i}.show_until`)} />
                </Field>
              </div>
              <Field label="Text" htmlFor={`s${i}-body`} hint="Markdown">
                <TextArea id={`s${i}-body`} rows={4} {...register(`sponsors.${i}.body`)} />
              </Field>
              <Button type="button" variant="danger" size="sm" onClick={() => sponsors.remove(i)}>
                <Trash2 size={14} /> Remove sponsor
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Saving…" : "Save text and sponsors"}
        </Button>
      </div>
    </form>
  );
}
