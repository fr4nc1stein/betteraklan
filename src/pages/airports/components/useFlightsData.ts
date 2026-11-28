import { useCallback, useEffect, useState } from 'react';

import { fetchFlightsData, refetchFlightsData } from '@/lib/flights';

import { FlightsResponseData, NormalizedFlight } from '@/types/flights';

export type FlightsState = 'loading' | 'ready' | 'error';

/**
 * Today's schedule for both airports from /api/flights. `state` is 'error'
 * when the API can't be reached (always the case in local dev), so pages can
 * show a calm "not available right now" instead of zeros.
 */
export function useFlightsData() {
  const [data, setData] = useState<FlightsResponseData | null>(null);
  const [state, setState] = useState<FlightsState>('loading');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchFlightsData()
      .then(d => {
        if (cancelled) return;
        setData(d);
        setState('ready');
      })
      .catch(() => {
        if (!cancelled) setState('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const d = await refetchFlightsData();
      setData(d);
      setState('ready');
    } catch {
      // Keep whatever we already show; only flag an error if we had nothing
      setState(s => (s === 'ready' ? s : 'error'));
    } finally {
      setRefreshing(false);
    }
  }, []);

  const flightsFor = useCallback(
    (slug: string): NormalizedFlight[] =>
      data?.airports.find(a => a.slug === slug)?.flights ?? [],
    [data]
  );

  return {
    state,
    refreshing,
    refresh,
    updatedAt: data?.updatedAt ?? null,
    flightsFor,
  };
}
