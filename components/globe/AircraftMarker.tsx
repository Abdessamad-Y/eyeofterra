'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { latLonToVector3, planeOrientation } from '@/lib/coordinates';
import { getAltitudeColor } from '@/lib/opensky';
import type { FlightState } from '@/types/flight';

interface Props {
  flight: FlightState;
  isSelected: boolean;
  onSelect: (flight: FlightState) => void;
}

function buildPlaneGeo(): THREE.ShapeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0,    1.4);
  s.lineTo(0.13, 0.7);
  s.lineTo(1.1,  0.1);
  s.lineTo(0.18, -0.25);
  s.lineTo(0.13, -0.85);
  s.lineTo(0.48, -1.15);
  s.lineTo(0.28, -1.45);
  s.lineTo(0,    -1.1);
  s.lineTo(-0.28,-1.45);
  s.lineTo(-0.48,-1.15);
  s.lineTo(-0.13,-0.85);
  s.lineTo(-0.18,-0.25);
  s.lineTo(-1.1,  0.1);
  s.lineTo(-0.13, 0.7);
  s.closePath();
  return new THREE.ShapeGeometry(s, 2);
}

const GEO = buildPlaneGeo();
// Slightly larger ring around selected plane
const RING_GEO = new THREE.RingGeometry(1.6, 2.1, 40);

export default function AircraftMarker({ flight, isSelected, onSelect }: Props) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef  = useRef<THREE.Mesh>(null);

  const position = useMemo(
    () => latLonToVector3(flight.latitude, flight.longitude, flight.baroAltitude),
    [flight.latitude, flight.longitude, flight.baroAltitude],
  );

  const quaternion = useMemo(
    () => planeOrientation(flight.latitude, flight.longitude, flight.trueTrack),
    [flight.latitude, flight.longitude, flight.trueTrack],
  );

  const color = getAltitudeColor(flight.baroAltitude, flight.onGround);
  const scale = 0.022; // bigger than the instanced planes

  // Pulse the ring
  useFrame(({ clock }) => {
    if (!ringRef.current || !isSelected) return;
    const s = 1 + 0.35 * Math.sin(clock.getElapsedTime() * 3.5);
    ringRef.current.scale.setScalar(s);
  });

  return (
    <group
      ref={groupRef}
      position={position}
      quaternion={quaternion}
      scale={scale}
      onClick={(e) => { e.stopPropagation(); onSelect(flight); }}
      onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'default'; }}
    >
      {/* White plane silhouette */}
      <mesh geometry={GEO}>
        <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
      </mesh>

      {/* Colored glow behind the silhouette (slightly larger) */}
      <mesh geometry={GEO} scale={1.3}>
        <meshBasicMaterial color={color} transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* Pulsing selection ring */}
      <mesh ref={ringRef} geometry={RING_GEO}>
        <meshBasicMaterial color={color} transparent opacity={0.75} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}
