import type { Coordinates } from '@/types';

/** Haversine distance in kilometers between two mock coordinates. */
export function haversineKm(a: Coordinates, b: Coordinates): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return R * c;
}

/** Rough ETA in minutes given distance, assuming ~28km/h average city speed. */
export function estimateEtaMinutes(distanceKm: number): number {
  const avgSpeedKmh = 28;
  return Math.max(2, (distanceKm / avgSpeedKmh) * 60);
}

/** Projects lat/lng within Birjand's mock bounding box to 0-100 percent for the mock map SVG/canvas. */
export function projectToMapPercent(
  coord: Coordinates,
  bounds = { minLat: 32.84, maxLat: 32.90, minLng: 59.18, maxLng: 59.24 }
): { x: number; y: number } {
  const x = ((coord.lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * 100;
  const y = 100 - ((coord.lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * 100;
  return {
    x: Math.min(96, Math.max(4, x)),
    y: Math.min(96, Math.max(4, y)),
  };
}
