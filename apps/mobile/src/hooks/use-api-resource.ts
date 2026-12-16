import { useCallback, useEffect, useState } from 'react';

export interface ApiResource<T> {
  data: T | undefined;
  loading: boolean;
  error: string | undefined;
  reload: () => Promise<void>;
}

const messageOf = (caught: unknown) => (caught instanceof Error ? caught.message : String(caught));

/** Loads data when the screen opens and again on reload(); keeps the last data while reloading. */
export function useApiResource<T>(load: () => Promise<T>): ApiResource<T> {
  const [data, setData] = useState<T>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();

  /** Callbacks for the request's answer; they do nothing once the screen is gone. */
  const handlers = useCallback(
    (isActive: () => boolean) =>
      [
        (loaded: T) => {
          if (isActive()) {
            setData(loaded);
            setError(undefined);
            setLoading(false);
          }
        },
        (caught: unknown) => {
          if (isActive()) {
            setError(messageOf(caught));
            setLoading(false);
          }
        },
      ] as const,
    [],
  );

  useEffect(() => {
    let active = true;
    void load().then(...handlers(() => active));
    return () => {
      active = false;
    };
  }, [load, handlers]);

  const reload = useCallback(async () => {
    setLoading(true);
    await load().then(...handlers(() => true));
  }, [load, handlers]);

  return { data, loading, error, reload };
}
