import type { Coordinates } from '@/types';
import { haversineKm, projectToMapPercent } from '@/utils/distance';
import { MOCK_CENTER } from '@/data/mockData';

/**
 * mapService — abstracts all map/geo concerns behind a stable interface.
 * Today it's backed by a Mock/SVG map with hand-picked Birjand coordinates.
 * Swapping in Google Maps / Mapbox / OpenStreetMap later only requires
 * re-implementing these functions; callers (components) never talk to a
 * map SDK directly.
 */
export const mapService = {
  provider: 'MOCK' as 'MOCK' | 'GOOGLE_MAPS' | 'MAPBOX' | 'OSM',

  distanceKm(a: Coordinates, b: Coordinates): number {
    return haversineKm(a, b);
  },

  toScreenPercent(coord: Coordinates) {
    return projectToMapPercent(coord);
  },

  getMockUserLocation(): Coordinates {
    // In a real integration this would call the device GPS / browser geolocation API.
    return {
      lat: MOCK_CENTER.lat + (Math.random() - 0.5) * 0.006,
      lng: MOCK_CENTER.lng + (Math.random() - 0.5) * 0.006,
    };
  },
};
