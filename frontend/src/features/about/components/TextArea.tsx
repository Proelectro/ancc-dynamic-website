import { forwardRef, type ComponentProps } from "react";

export const TextArea = forwardRef<HTMLTextAreaElement, ComponentProps<"textarea">>((props, ref) => (
  <textarea
    ref={ref}
    className="w-full rounded-lg border border-border bg-surface px-3 py-2 font-mono text-sm text-fg placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
    {...props}
  />
));
TextArea.displayName = "TextArea";
