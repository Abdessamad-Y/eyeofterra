'use client';

import useSWR from 'swr';
import { parseOpenSkyResponse } from '@/lib/opensky';
import type { FlightState, OpenSkyResponse } from '@/types/flight';
import { REFRESH_INTERVAL_MS } from '@/lib/constants';

const fetcher = (url: string) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json() as Promise<OpenSkyResponse>;
  });

export function useFlightData() {
  const { data, error, isLoading, isValidating } = useSWR<OpenSkyResponse>(
    '/api/flights',
    fetcher,
    {
      refreshInterval: REFRESH_INTERVAL_MS,
      revalidateOnFocus: false,
      dedupingInterval: REFRESH_INTERVAL_MS - 1000,
      keepPreviousData: true,
    },
  );

  const flights: FlightState[] = data ? parseOpenSkyResponse(data) : [];

  return {
    flights,
    lastUpdated: data?.time ?? null,
    isLoading,
    isRefreshing: isValidating && !isLoading,
    error: error as Error | null,
  };
}
