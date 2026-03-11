'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { EARTH_RADIUS } from '@/lib/constants';

// Radius just above borders
const CITY_RADIUS = EARTH_RADIUS * 1.005;

const CITIES = [
  { name: 'London',       lat:  51.51, lon:  -0.13 },
  { name: 'Paris',        lat:  48.85, lon:   2.35 },
  { name: 'Berlin',       lat:  52.52, lon:  13.40 },
  { name: 'Moscow',       lat:  55.75, lon:  37.62 },
  { name: 'Istanbul',     lat:  41.01, lon:  28.98 },
  { name: 'Dubai',        lat:  25.20, lon:  55.27 },
  { name: 'Karachi',      lat:  24.86, lon:  67.01 },
  { name: 'Mumbai',       lat:  19.08, lon:  72.88 },
  { name: 'Delhi',        lat:  28.61, lon:  77.23 },
  { name: 'Beijing',      lat:  39.91, lon: 116.39 },
  { name: 'Shanghai',     lat:  31.23, lon: 121.47 },
  { name: 'Tokyo',        lat:  35.69, lon: 139.69 },
  { name: 'Seoul',        lat:  37.57, lon: 126.98 },
  { name: 'Singapore',    lat:   1.35, lon: 103.82 },
  { name: 'Jakarta',      lat:  -6.21, lon: 106.85 },
  { name: 'Sydney',       lat: -33.87, lon: 151.21 },
  { name: 'Cairo',        lat:  30.04, lon:  31.24 },
  { name: 'Lagos',        lat:   6.52, lon:   3.38 },
  { name: 'Johannesburg', lat: -26.20, lon:  28.04 },
  { name: 'Nairobi',      lat:  -1.29, lon:  36.82 },
  { name: 'Casablanca',   lat:  33.57, lon:  -7.59 },
  { name: 'New York',     lat:  40.71, lon: -74.01 },
  { name: 'Los Angeles',  lat:  34.05, lon:-118.24 },
  { name: 'Chicago',      lat:  41.88, lon: -87.63 },
  { name: 'Toronto',      lat:  43.65, lon: -79.38 },
  { name: 'Mexico City',  lat:  19.43, lon: -99.13 },
  { name: 'São Paulo',    lat: -23.55, lon: -46.63 },
  { name: 'Buenos Aires', lat: -34.61, lon: -58.38 },
  { name: 'Lima',         lat: -12.05, lon: -77.04 },
  { name: 'Bogotá',       lat:   4.71, lon: -74.07 },
] as const;

function cityToVec3(lat: number, lon: number): [number, number, number] {
  const latRad = (lat * Math.PI) / 180;
  const lonRad = (lon * Math.PI) / 180;
  return [
    CITY_RADIUS * Math.cos(latRad) * Math.cos(lonRad),
    CITY_RADIUS * Math.sin(latRad),
    -CITY_RADIUS * Math.cos(latRad) * Math.sin(lonRad),
  ];
}

// Single instanced mesh for all city dots
export default function Cities() {
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const geometry = useMemo(() => new THREE.SphereGeometry(0.008, 6, 6), []);
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffcc44',
        transparent: true,
        opacity: 0.9,
      }),
    [],
  );

  // Glow halo material (larger sphere, additive)
  const glowGeo = useMemo(() => new THREE.SphereGeometry(0.016, 6, 6), []);
  const glowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ff9900',
        transparent: true,
        opacity: 0.25,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  const dotMeshRef = (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return;
    CITIES.forEach((city, i) => {
      const [x, y, z] = cityToVec3(city.lat, city.lon);
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };

  const glowMeshRef = (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return;
    CITIES.forEach((city, i) => {
      const [x, y, z] = cityToVec3(city.lat, city.lon);
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };

  return (
    <>
      <instancedMesh
        ref={dotMeshRef}
        args={[geometry, material, CITIES.length]}
      />
      <instancedMesh
        ref={glowMeshRef}
        args={[glowGeo, glowMat, CITIES.length]}
      />
    </>
  );
}
