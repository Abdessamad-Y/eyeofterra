'use client';

import { useState, useCallback } from 'react';
import type { FlightState } from '@/types/flight';

export function useGlobeInteraction() {
  const [selectedFlight, setSelectedFlight] = useState<FlightState | null>(null);

  const selectFlight = useCallback((flight: FlightState | null) => {
    setSelectedFlight(flight);
  }, []);

  return { selectedFlight, selectFlight };
}
