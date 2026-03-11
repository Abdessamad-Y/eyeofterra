import * as THREE from 'three';
import { EARTH_RADIUS, EARTH_RADIUS_KM } from './constants';

/**
 * Compute a point on the great circle from (lat, lon) at bearing (deg) and
 * angular distance d (radians). Returns [lat, lon] in degrees.
 */
function greatCirclePoint(
  lat: number, lon: number, bearingDeg: number, dRad: number,
): [number, number] {
  const lat1 = (lat * Math.PI) / 180;
  const lon1 = (lon * Math.PI) / 180;
  const b = (bearingDeg * Math.PI) / 180;

  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(dRad) +
    Math.cos(lat1) * Math.sin(dRad) * Math.cos(b),
  );
  const lon2 = lon1 + Math.atan2(
    Math.sin(b) * Math.sin(dRad) * Math.cos(lat1),
    Math.cos(dRad) - Math.sin(lat1) * Math.sin(lat2),
  );

  return [(lat2 * 180) / Math.PI, (lon2 * 180) / Math.PI];
}

/**
 * Generate great circle points along the flight path.
 * Returns Vector3 positions on the sphere surface at EARTH_RADIUS.
 */
export function flightPathPoints(
  lat: number,
  lon: number,
  headingDeg: number,
  altMeters: number,
  opts: { trailCount?: number; forwardCount?: number; stepKm?: number } = {},
): { trail: THREE.Vector3[]; forward: THREE.Vector3[] } {
  const { trailCount = 12, forwardCount = 30, stepKm = 80 } = opts;
  const stepRad = stepKm / EARTH_RADIUS_KM;

  const trail: THREE.Vector3[] = [];
  for (let i = trailCount; i >= 1; i--) {
    const [la, lo] = greatCirclePoint(lat, lon, (headingDeg + 180) % 360, stepRad * i);
    trail.push(latLonToVector3(la, lo, altMeters));
  }

  const forward: THREE.Vector3[] = [];
  for (let i = 1; i <= forwardCount; i++) {
    const [la, lo] = greatCirclePoint(lat, lon, headingDeg, stepRad * i);
    forward.push(latLonToVector3(la, lo, altMeters));
  }

  return { trail, forward };
}

/**
 * Convert geographic coordinates + altitude to a Three.js Vector3.
 *
 * Three.js coordinate system (+Y up, right-hand):
 *   +Y = north pole
 *   +Z = toward viewer at (0°lat, 0°lon)
 *   +X = east at equator
 *
 * We negate Z so that increasing longitude rotates correctly.
 */
export function latLonToVector3(
  lat: number,
  lon: number,
  altMeters = 0,
): THREE.Vector3 {
  const altKm = altMeters / 1000;
  const r = EARTH_RADIUS + altKm / EARTH_RADIUS_KM;

  const latRad = (lat * Math.PI) / 180;
  const lonRad = (lon * Math.PI) / 180;

  const x = r * Math.cos(latRad) * Math.cos(lonRad);
  const y = r * Math.sin(latRad);
  const z = -r * Math.cos(latRad) * Math.sin(lonRad);

  return new THREE.Vector3(x, y, z);
}

/**
 * Returns a quaternion for a flat airplane shape defined in XY plane (nose = +Y).
 *
 * Builds from first principles using the sphere's tangent basis at (lat, lon):
 *   northTangent = d/dlat of position  (points toward north pole)
 *   eastTangent  = northTangent × outward
 *   headingDir   = cos(track)*north + sin(track)*east
 *
 * Resulting frame:
 *   X (right wing) = headingDir × outward
 *   Y (nose)       = headingDir
 *   Z (face up)    = outward  ← perpendicular to sphere surface, toward camera
 */
export function planeOrientation(
  lat: number,
  lon: number,
  trueTrack: number,
): THREE.Quaternion {
  const latRad = (lat * Math.PI) / 180;
  const lonRad = (lon * Math.PI) / 180;

  // Unit outward normal
  const outward = latLonToVector3(lat, lon, 0).normalize();

  // North tangent = ∂position/∂lat (normalised)
  const north = new THREE.Vector3(
    -Math.sin(latRad) * Math.cos(lonRad),
     Math.cos(latRad),
     Math.sin(latRad) * Math.sin(lonRad),
  ).normalize();

  // East tangent (right-hand rule relative to our negated-Z coord system)
  const east = new THREE.Vector3().crossVectors(north, outward);

  // Heading direction in the tangential plane (clockwise from north)
  const trackRad = (trueTrack * Math.PI) / 180;
  const headingDir = new THREE.Vector3()
    .addScaledVector(north,  Math.cos(trackRad))
    .addScaledVector(east,   Math.sin(trackRad))
    .normalize();

  // Right-wing axis
  const rightWing = new THREE.Vector3().crossVectors(headingDir, outward).normalize();

  // Assemble rotation matrix: col0=X(wing), col1=Y(nose), col2=Z(outward)
  const m = new THREE.Matrix4().makeBasis(rightWing, headingDir, outward);
  return new THREE.Quaternion().setFromRotationMatrix(m);
}

/** @deprecated Use planeOrientation for flat shapes */
export function aircraftOrientation(
  lat: number,
  lon: number,
  trueTrack: number,
): THREE.Quaternion {
  return planeOrientation(lat, lon, trueTrack);
}
