import { useEffect, useState } from 'react';

/**
 * Run an async loader and track it: { data, error, loading, retry }.
 * Re-runs when `key` changes (e.g. the part id), and ignores answers that
 * arrive after the page has moved on.
 * @template T
 * @param {() => Promise<T>} load
 * @param {string} key
 */
export function useLoad(load, key) {
  const [state, setState] = useState(
    /** @type {{ data: T|null, error: Error|null, loading: boolean }} */ ({ data: null, error: null, loading: true }),
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ data: null, error: null, loading: true });
    load()
      .then((data) => active && setState({ data, error: null, loading: false }))
      .catch((error) => active && setState({ data: null, error, loading: false }));
    return () => {
      active = false;
    };
    // `load` is a new function each render; `key` says when it really changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}
