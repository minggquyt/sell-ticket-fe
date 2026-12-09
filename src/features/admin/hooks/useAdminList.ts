import { useCallback, useEffect, useState } from 'react';

/**
 * Shared list loading for the admin data hooks (events, tickets, refunds).
 * All three had the same copy-pasted block: items + loading + error state,
 * an initial fetch guarded by a `cancelled` flag, and a `reload` callback.
 * The effect only starts the fetch; state is updated in the async
 * continuations below, never synchronously inside the effect (lint rule
 * react(set-state-in-effect)).
 */
export function useAdminList<T>(
  fetchItems: () => Promise<T[]>,
  loadError: string,
) {
  const [items, setItems] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchItems()
      .then((data) => {
        if (cancelled) return;
        setItems(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : loadError);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchItems, loadError]);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setItems(await fetchItems());
    } catch (err) {
      setError(err instanceof Error ? err.message : loadError);
    } finally {
      setIsLoading(false);
    }
  }, [fetchItems, loadError]);

  return { items, isLoading, error, reload };
}
