import { useEffect, useState } from 'react';
import { getCatalog } from './api.js';

/**
 * React hook around getCatalog(): { catalog, error, retry }.
 * catalog is null while loading.
 */
export function useCatalog() {
  const [catalog, setCatalog] = useState(/** @type {import('./api.js').Catalog|null} */ (null));
  const [error, setError] = useState(/** @type {Error|null} */ (null));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setError(null);
    getCatalog()
      .then((c) => active && setCatalog(c))
      .catch((e) => active && setError(e));
    return () => {
      active = false;
    };
  }, [attempt]);

  return { catalog, error, retry: () => setAttempt((n) => n + 1) };
}
