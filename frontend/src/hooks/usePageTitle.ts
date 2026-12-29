import { useEffect } from "react";

const SITE = "ANCC · IIT Delhi";

/** Sets the browser tab's title while the page is open. PageHeader calls it, so most pages don't have to. */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · ${SITE}`;
    return () => {
      document.title = SITE;
    };
  }, [title]);
}
