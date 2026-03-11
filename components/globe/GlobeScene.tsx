'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { Suspense } from 'react';
import Earth from './Earth';
import Atmosphere from './Atmosphere';
import FlightLayer from './FlightLayer';
import FlightPanel from '@/components/ui/FlightPanel';
import StatsBar from '@/components/ui/StatsBar';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import ErrorBanner from '@/components/ui/ErrorBanner';
import { useFlightData } from '@/hooks/useFlightData';
import { useGlobeInteraction } from '@/hooks/useGlobeInteraction';

export default function GlobeScene() {
  const { flights, lastUpdated, isLoading, isRefreshing, error } = useFlightData();
  const { selectedFlight, selectFlight } = useGlobeInteraction();

  return (
    <>
      {/* ── Three.js canvas ── */}
      <Canvas
        camera={{ position: [0, 0, 2.8], fov: 45, near: 0.01, far: 200 }}
        gl={{ antialias: true, alpha: false }}
        style={{ background: '#020812' }}
        raycaster={{ params: { Points: { threshold: 0.01 } } as never }}
      >
        {/*
          Stylized lighting: strong ambient so planet is fully visible everywhere,
          + a soft directional light from top-right for subtle 3-D depth shading.
        */}
        <ambientLight intensity={1.8} />
        <directionalLight position={[4, 2, 4]} intensity={0.6} castShadow={false} />

        <Suspense fallback={null}>
          {/* Deep starfield */}
          <Stars radius={90} depth={60} count={7000} factor={4} saturation={0} fade />

          {/* Planet */}
          <Earth />

          {/* Atmospheric halo */}
          <Atmosphere />

          {/* Aircraft layer — InstancedMesh + selected marker */}
          <FlightLayer
            flights={flights}
            selectedIcao={selectedFlight?.icao24 ?? null}
            onSelectFlight={selectFlight}
          />
        </Suspense>

        <OrbitControls
          enablePan={false}
          minDistance={1.25}
          maxDistance={10}
          rotateSpeed={0.4}
          zoomSpeed={0.6}
          autoRotate={!selectedFlight}
          autoRotateSpeed={0.25}
        />
      </Canvas>

      {/* ── DOM overlay ── */}
      <StatsBar
        flightCount={flights.length}
        lastUpdated={lastUpdated}
        isRefreshing={isRefreshing}
      />

      {selectedFlight && (
        <FlightPanel flight={selectedFlight} onClose={() => selectFlight(null)} />
      )}

      {isLoading && flights.length === 0 && <LoadingOverlay />}

      {error && !isLoading && <ErrorBanner message={error.message} />}
    </>
  );
}
