import { Mail } from "lucide-react";
import { useState } from "react";

/** The address is only in the page after a click, to keep it away from scrapers. */
export function ContactEmail({ encoded }: { encoded: string }) {
  const [email, setEmail] = useState<string>();
  const style = "inline-flex cursor-pointer items-center gap-1.5 text-accent hover:underline";
  return email ? (
    <a href={`mailto:${email}`} className={style}>
      <Mail size={14} /> {email}
    </a>
  ) : (
    <button type="button" onClick={() => setEmail(atob(encoded))} className={style}>
      <Mail size={14} /> Show email
    </button>
  );
}
