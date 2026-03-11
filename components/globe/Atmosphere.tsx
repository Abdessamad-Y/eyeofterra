'use client';

import { BackSide, AdditiveBlending } from 'three';
import { EARTH_RADIUS } from '@/lib/constants';

export default function Atmosphere() {
  return (
    <>
      {/* Tight inner cyan haze */}
      <mesh>
        <sphereGeometry args={[EARTH_RADIUS * 1.015, 64, 64]} />
        <meshBasicMaterial
          color="#0af"
          transparent
          opacity={0.10}
          side={BackSide}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Wide diffuse outer glow */}
      <mesh>
        <sphereGeometry args={[EARTH_RADIUS * 1.06, 64, 64]} />
        <meshBasicMaterial
          color="#0055aa"
          transparent
          opacity={0.07}
          side={BackSide}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}
