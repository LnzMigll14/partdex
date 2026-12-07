import { useEffect } from 'react';

/** Sets the browser tab title: "990 EVO Plus · Partdex". */
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Partdex` : 'Partdex: every part, every price';
  }, [title]);
}
