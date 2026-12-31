import { useCallback, useEffect, useState } from 'react';

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body && { 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

export function useApi(path) {
  const [state, setState] = useState({ data: null, error: null });

  const reload = useCallback(
    () =>
      api(path).then(
        (data) => setState({ data, error: null }),
        (error) => setState({ data: null, error: error.message })
      ),
    [path]
  );

  useEffect(() => {
    let current = true;
    api(path).then(
      (data) => current && setState({ data, error: null }),
      (error) => current && setState({ data: null, error: error.message })
    );
    return () => {
      current = false;
    };
  }, [path]);

  return { ...state, reload };
}
