'use client';

import { useRef, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import type { Points, BufferGeometry } from 'three';
import { latLonToVector3 } from '@/lib/coordinates';
import { getAltitudeColor } from '@/lib/opensky';
import type { FlightState } from '@/types/flight';
import AircraftMarker from './AircraftMarker';
import FlightPath from './FlightPath';

interface Props {
  flights: FlightState[];
  selectedIcao: string | null;
  onSelectFlight: (flight: FlightState | null) => void;
}

// ── Canvas airplane icon texture ─────────────────────────────────────────────
// Drawn once, reused across all points. White silhouette on transparent bg.
function createPlaneTexture(): THREE.CanvasTexture {
  const sz = 128;
  const canvas = document.createElement('canvas');
  canvas.width = sz;
  canvas.height = sz;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, sz, sz);

  const cx = sz / 2;
  const cy = sz / 2;
  const sc = sz * 0.35; // scale so wings fit within canvas

  ctx.fillStyle = 'white';
  ctx.beginPath();
  // Nose pointing UP (canvas +Y is down, so nose is at cy - offset)
  ctx.moveTo(cx,           cy - 1.4 * sc);  // nose
  ctx.lineTo(cx + 0.13*sc, cy - 0.7 * sc);  // right fuselage
  ctx.lineTo(cx + 1.1 *sc, cy - 0.1 * sc);  // right wingtip
  ctx.lineTo(cx + 0.18*sc, cy + 0.25* sc);  // right wing trailing
  ctx.lineTo(cx + 0.13*sc, cy + 0.85* sc);  // right tail start
  ctx.lineTo(cx + 0.48*sc, cy + 1.15* sc);  // right tailfin tip
  ctx.lineTo(cx + 0.28*sc, cy + 1.45* sc);  // right tailfin back
  ctx.lineTo(cx,           cy + 1.1 * sc);  // center back
  ctx.lineTo(cx - 0.28*sc, cy + 1.45* sc);  // left tailfin back
  ctx.lineTo(cx - 0.48*sc, cy + 1.15* sc);  // left tailfin tip
  ctx.lineTo(cx - 0.13*sc, cy + 0.85* sc);  // left tail start
  ctx.lineTo(cx - 0.18*sc, cy + 0.25* sc);  // left wing trailing
  ctx.lineTo(cx - 1.1 *sc, cy - 0.1 * sc);  // left wingtip
  ctx.lineTo(cx - 0.13*sc, cy - 0.7 * sc);  // left fuselage
  ctx.closePath();
  ctx.fill();

  return new THREE.CanvasTexture(canvas);
}

// Lazily initialised (requires browser DOM)
let _planeTexture: THREE.CanvasTexture | null = null;
function getPlaneTexture(): THREE.CanvasTexture {
  if (!_planeTexture) _planeTexture = createPlaneTexture();
  return _planeTexture;
}

// ─────────────────────────────────────────────────────────────────────────────

export default function FlightLayer({ flights, selectedIcao, onSelectFlight }: Props) {
  const pointsRef = useRef<Points>(null);
  const geoRef    = useRef<BufferGeometry>(null);

  const selectedFlight = useMemo(
    () => flights.find((f) => f.icao24 === selectedIcao) ?? null,
    [flights, selectedIcao],
  );

  const unselected = useMemo(
    () => flights.filter((f) => f.icao24 !== selectedIcao),
    [flights, selectedIcao],
  );

  const { positions, colors } = useMemo(() => {
    const n   = unselected.length;
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const c   = new THREE.Color();

    unselected.forEach((f, i) => {
      const v = latLonToVector3(f.latitude, f.longitude, f.baroAltitude);
      pos[i * 3]     = v.x;
      pos[i * 3 + 1] = v.y;
      pos[i * 3 + 2] = v.z;

      c.set(getAltitudeColor(f.baroAltitude, f.onGround));
      col[i * 3]     = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    });
    return { positions: pos, colors: col };
  }, [unselected]);

  // Push new buffers into existing geometry without remounting
  useEffect(() => {
    const geo = geoRef.current;
    if (!geo) return;
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color',    new THREE.BufferAttribute(colors, 3));
    geo.setDrawRange(0, unselected.length);
    geo.computeBoundingSphere();
  }, [positions, colors, unselected.length]);

  return (
    <>
      <points
        ref={pointsRef}
        frustumCulled={false}
        onClick={(e) => {
          e.stopPropagation();
          if (e.index === undefined) return;
          const f = unselected[e.index];
          if (f) onSelectFlight(f);
        }}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'default'; }}
      >
        <bufferGeometry ref={geoRef} />
        <pointsMaterial
          map={getPlaneTexture()}
          size={0.038}
          vertexColors
          sizeAttenuation
          transparent
          alphaTest={0.15}
          depthWrite={false}
        />
      </points>

      {selectedFlight && (
        <>
          <AircraftMarker
            key={selectedFlight.icao24}
            flight={selectedFlight}
            isSelected
            onSelect={onSelectFlight}
          />
          <FlightPath flight={selectedFlight} />
        </>
      )}
    </>
  );
}
