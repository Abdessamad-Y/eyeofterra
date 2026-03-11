'use client';

import type { FlightState } from '@/types/flight';
import { formatAltitude, formatVelocity, getAltitudeColor, headingToCompass } from '@/lib/opensky';

interface Props {
  flight: FlightState;
  onClose: () => void;
}

export default function FlightPanel({ flight, onClose }: Props) {
  const dotColor = getAltitudeColor(flight.baroAltitude, flight.onGround);

  return (
    <aside
      className="
        absolute top-16 right-4 w-72
        bg-gray-900/90 backdrop-blur-md
        border border-gray-700/60 rounded-2xl
        text-white p-5 shadow-2xl z-20
      "
      style={{ animation: 'slideIn 0.2s ease-out' }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-xl font-mono font-bold tracking-widest">
            {flight.callsign}
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">{flight.icao24.toUpperCase()}</p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close"
          className="text-gray-500 hover:text-white transition-colors text-2xl leading-none mt-0.5"
        >
          ×
        </button>
      </div>

      {/* Status badge */}
      <div className="mb-4">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-800 border border-gray-700">
          <span
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: dotColor }}
          />
          {flight.onGround ? 'On Ground' : 'In Flight'}
        </span>
      </div>

      {/* Data rows */}
      <dl className="space-y-2.5 text-sm">
        <Row label="Country" value={flight.originCountry} />
        <Row label="Altitude" value={flight.onGround ? 'Ground' : formatAltitude(flight.baroAltitude)} />
        <Row label="Speed" value={formatVelocity(flight.velocity)} />
        <Row
          label="Heading"
          value={`${Math.round(flight.trueTrack)}° ${headingToCompass(flight.trueTrack)}`}
        />
        <Row
          label="Vertical"
          value={`${flight.verticalRate >= 0 ? '+' : ''}${Math.round(flight.verticalRate)} m/s`}
        />
        <Row
          label="Position"
          value={`${flight.latitude.toFixed(3)}°, ${flight.longitude.toFixed(3)}°`}
        />
      </dl>

      {/* Legend */}
      <div className="mt-5 pt-4 border-t border-gray-800">
        <p className="text-xs text-gray-500 mb-2">Altitude legend</p>
        <div className="flex gap-3 text-xs">
          <LegendDot color="#94a3b8" label="Ground" />
          <LegendDot color="#4ade80" label="Low" />
          <LegendDot color="#60a5fa" label="Mid" />
          <LegendDot color="#fbbf24" label="High" />
        </div>
      </div>
    </aside>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-gray-400 shrink-0">{label}</dt>
      <dd className="text-right font-mono text-gray-100 text-xs leading-relaxed truncate">{value}</dd>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1 text-gray-400">
      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}
