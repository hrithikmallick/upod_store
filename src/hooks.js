import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

// Loads `path` and reloads when it changes. A null path loads nothing.
export function useApi(path, orderToken) {
  const [state, setState] = useState({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!path) return;
    let live = true;
    api(path, { headers: orderToken && { 'X-Order-Token': orderToken } }).then(
      ({ data, meta }) => live && setState({ path, data, meta }),
      (error) => live && setState({ path, error }),
    );
    return () => { live = false; };
  }, [path, orderToken, attempt]);

  const reload = useCallback(() => {
    setState({});
    setAttempt((previous) => previous + 1);
  }, []);

  const { data, meta, error } = state.path === path ? state : {};
  return { data, meta, error, loading: Boolean(path) && !data && !error, reload };
}

export function useDebounced(value, delay = 300) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}
