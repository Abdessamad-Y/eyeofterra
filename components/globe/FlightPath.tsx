'use client';

import { useMemo } from 'react';
import { flightPathPoints } from '@/lib/coordinates';
import type { FlightState } from '@/types/flight';

interface Props {
  flight: FlightState;
}

export default function FlightPath({ flight }: Props) {
  const { trail, forward } = useMemo(
    () =>
      flightPathPoints(
        flight.latitude,
        flight.longitude,
        flight.trueTrack,
        flight.baroAltitude,
        { trailCount: 10, forwardCount: 25, stepKm: 90 },
      ),
    [flight.latitude, flight.longitude, flight.trueTrack, flight.baroAltitude],
  );

  return (
    <group>
      {/* Trail dots (white, fading back) */}
      {trail.map((pos, i) => {
        const t = (i + 1) / trail.length; // 0=oldest → 1=nearest aircraft
        return (
          <mesh key={`trail-${i}`} position={pos}>
            <sphereGeometry args={[0.003 * t, 4, 4]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={t * 0.65} depthWrite={false} />
          </mesh>
        );
      })}

      {/* Forward projected path — cyan dashes (every other dot skipped) */}
      {forward.map((pos, i) => {
        if (i % 2 !== 0) return null; // dashed: skip odd indices
        const t = 1 - i / forward.length; // 1=near aircraft → 0=tip
        return (
          <mesh key={`fwd-${i}`} position={pos}>
            <sphereGeometry args={[0.0028 * t, 4, 4]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={t * 0.55} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
}
