// Raw tuple from OpenSky API (indices match the documented schema)
export type OpenSkyStateVector = [
  string,          // 0  icao24
  string | null,   // 1  callsign
  string,          // 2  origin_country
  number | null,   // 3  time_position
  number,          // 4  last_contact
  number | null,   // 5  longitude
  number | null,   // 6  latitude
  number | null,   // 7  baro_altitude  (meters)
  boolean,         // 8  on_ground
  number | null,   // 9  velocity       (m/s)
  number | null,   // 10 true_track     (degrees, 0=north, clockwise)
  number | null,   // 11 vertical_rate  (m/s)
  number[] | null, // 12 sensors
  number | null,   // 13 geo_altitude   (meters)
  string | null,   // 14 squawk
  boolean,         // 15 spi
  number,          // 16 position_source
];

export interface OpenSkyResponse {
  time: number;
  states: OpenSkyStateVector[] | null;
}

// Normalized, typed flight state used throughout the app
export interface FlightState {
  icao24: string;
  callsign: string;
  originCountry: string;
  longitude: number;    // degrees
  latitude: number;     // degrees
  baroAltitude: number; // meters
  onGround: boolean;
  velocity: number;     // m/s
  trueTrack: number;    // degrees clockwise from north
  verticalRate: number; // m/s
  geoAltitude: number;  // meters
}
