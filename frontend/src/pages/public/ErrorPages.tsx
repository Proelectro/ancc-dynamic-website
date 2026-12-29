import { Link, useRouteError } from "react-router-dom";

import { Button, buttonStyles } from "@/components/ui";
import { usePageTitle } from "@/hooks/usePageTitle";

function Message({ code, title, body }: { code: string; title: string; body: string }) {
  usePageTitle(title);
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="font-mono text-sm text-accent">{code}</p>
      <h1 className="mt-2 text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-muted">{body}</p>
      <Link to="/" className={buttonStyles({ variant: "secondary", className: "mt-6" })}>
        Back to home
      </Link>
    </div>
  );
}

export const NotFoundPage = () => (
  <Message code="404" title="Page not found" body="The page you're looking for doesn't exist." />
);

export const ForbiddenPage = () => (
  <Message code="403" title="No access" body="Your account doesn't have the role needed for this page." />
);

/** Shown when a page crashes, instead of React Router's developer message. */
export function CrashPage() {
  console.error(useRouteError());
  usePageTitle("Something went wrong");
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-muted">This page ran into a problem. Reloading usually fixes it.</p>
      <div className="mt-6 flex justify-center gap-2">
        <Button onClick={() => window.location.reload()}>Reload</Button>
        <a href={import.meta.env.BASE_URL} className={buttonStyles({ variant: "secondary" })}>
          Back to home
        </a>
      </div>
    </div>
  );
}
