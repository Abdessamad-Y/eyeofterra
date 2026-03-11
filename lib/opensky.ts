import type { OpenSkyStateVector, OpenSkyResponse, FlightState } from '@/types/flight';

export function parseOpenSkyResponse(raw: OpenSkyResponse): FlightState[] {
  if (!raw.states) return [];

  return raw.states
    .filter((s): s is OpenSkyStateVector => s[5] !== null && s[6] !== null)
    .map(
      (s): FlightState => ({
        icao24: s[0],
        callsign: (s[1] ?? '').trim() || s[0],
        originCountry: s[2],
        longitude: s[5]!,
        latitude: s[6]!,
        baroAltitude: s[7] ?? 0,
        onGround: s[8],
        velocity: s[9] ?? 0,
        trueTrack: s[10] ?? 0,
        verticalRate: s[11] ?? 0,
        geoAltitude: s[13] ?? s[7] ?? 0,
      }),
    );
}

export function getAltitudeColor(altMeters: number, onGround: boolean): string {
  if (onGround) return '#94a3b8';   // slate-400
  if (altMeters < 3000) return '#4ade80'; // green-400
  if (altMeters < 9000) return '#60a5fa'; // blue-400
  return '#fbbf24'; // amber-400
}

export function formatVelocity(ms: number): string {
  return `${Math.round(ms * 3.6).toLocaleString()} km/h`;
}

export function formatAltitude(meters: number): string {
  const ft = Math.round(meters * 3.28084);
  return `${Math.round(meters).toLocaleString()} m  /  ${ft.toLocaleString()} ft`;
}

export function headingToCompass(deg: number): string {
  const dirs = [
    'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
    'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW',
  ];
  return dirs[Math.round(deg / 22.5) % 16];
}
