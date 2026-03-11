'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { EARTH_RADIUS } from '@/lib/constants';
import Borders from './Borders';
import Cities from './Cities';

export default function Earth() {
  const groupRef = useRef<Group>(null);

  // Very slow rotation so the globe feels alive
  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.02;
  });

  return (
    <group ref={groupRef}>
      {/* ── Dark solid base ─────────────────────────────────────────────── */}
      <mesh>
        <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
        <meshStandardMaterial
          color="#040e1f"
          roughness={0.7}
          metalness={0.15}
        />
      </mesh>

      {/* ── Latitude / longitude grid (wireframe) ───────────────────────── */}
      {/* 36 lon × 18 lat segments → clean 10° grid */}
      <mesh>
        <sphereGeometry args={[EARTH_RADIUS * 1.001, 36, 18]} />
        <meshBasicMaterial
          color="#1a6fa0"
          wireframe
          transparent
          opacity={0.18}
        />
      </mesh>

      {/* ── Brighter equator + prime-meridian ring ──────────────────────── */}
      <mesh>
        <sphereGeometry args={[EARTH_RADIUS * 1.002, 128, 4]} />
        <meshBasicMaterial
          color="#2299cc"
          wireframe
          transparent
          opacity={0.35}
        />
      </mesh>

      {/* ── Country borders (GeoJSON lines) ─────────────────────────────── */}
      <Borders />

      {/* ── Major city markers ──────────────────────────────────────────── */}
      <Cities />
    </group>
  );
}
