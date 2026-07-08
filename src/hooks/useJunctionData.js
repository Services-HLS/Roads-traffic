import { useState, useEffect, useCallback } from 'react';
import { loadJunctionData } from '../services/dataLoader';

export function useJunctionData(junctionId) {
  const [rawData, setRawData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    if (!junctionId) {
      setRawData(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    loadJunctionData(junctionId)
      .then((raw) => {
        if (!cancelled) {
          setRawData(raw);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setRawData(null);
          setError(err.message);
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [junctionId, refreshKey]);

  return { rawData, loading, error, refresh };
}
