import type { Driver, Station, Trip, Vehicle } from '@/types';
import { generateId } from '@/utils/id';

export type NewStationInput = Omit<Station, 'id'>;

export const stationService = {
  create(input: NewStationInput): Station {
    return { ...input, id: generateId('station') };
  },

  update(stations: Station[], id: string, patch: Partial<Station>): Station[] {
    return stations.map((s) => (s.id === id ? { ...s, ...patch } : s));
  },

  remove(stations: Station[], id: string): Station[] {
    return stations.filter((s) => s.id !== id);
  },

  findById(stations: Station[], id: string | null | undefined): Station | undefined {
    if (!id) return undefined;
    return stations.find((s) => s.id === id);
  },

  driverCount(drivers: Driver[], stationId: string): number {
    return drivers.filter((d) => d.stationId === stationId).length;
  },

  vehicleCount(drivers: Driver[], vehicles: Vehicle[], stationId: string): number {
    const driverIds = new Set(drivers.filter((d) => d.stationId === stationId).map((d) => d.id));
    return vehicles.filter((v) => v.driverId && driverIds.has(v.driverId)).length;
  },

  tripCount(trips: Trip[], stationId: string): number {
    return trips.filter((t) => t.stationId === stationId).length;
  },
};
