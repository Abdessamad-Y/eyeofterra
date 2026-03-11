'use client';

import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { EARTH_RADIUS } from '@/lib/constants';

// Radius just above the wireframe layers (1.001 and 1.002)
const BORDER_RADIUS = EARTH_RADIUS * 1.0035;

function coordToVec3(lat: number, lon: number): THREE.Vector3 {
  const latRad = (lat * Math.PI) / 180;
  const lonRad = (lon * Math.PI) / 180;
  return new THREE.Vector3(
    BORDER_RADIUS * Math.cos(latRad) * Math.cos(lonRad),
    BORDER_RADIUS * Math.sin(latRad),
    -BORDER_RADIUS * Math.cos(latRad) * Math.sin(lonRad),
  );
}

type Ring = [number, number][];

function buildGeometry(rings: Ring[]): THREE.BufferGeometry {
  const verts: number[] = [];
  for (const ring of rings) {
    for (let i = 0; i < ring.length - 1; i++) {
      const [lon0, lat0] = ring[i];
      const [lon1, lat1] = ring[i + 1];
      const v0 = coordToVec3(lat0, lon0);
      const v1 = coordToVec3(lat1, lon1);
      verts.push(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
  return geo;
}

export default function Borders() {
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/countries-110m.geojson')
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const rings: Ring[] = [];
        for (const feature of data.features) {
          const geom = feature.geometry as {
            type: string;
            coordinates: Ring[][] | Ring[][][];
          };
          if (geom.type === 'Polygon') {
            for (const ring of geom.coordinates as unknown as Ring[]) rings.push(ring);
          } else if (geom.type === 'MultiPolygon') {
            for (const polygon of geom.coordinates as unknown as Ring[][]) {
              for (const ring of polygon) rings.push(ring);
            }
          }
        }
        setGeometry(buildGeometry(rings));
      })
      .catch(() => { /* silently ignore network errors */ });
    return () => { cancelled = true; };
  }, []);

  if (!geometry) return null;

  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color="#1e90c0" transparent opacity={0.45} />
    </lineSegments>
  );
}
