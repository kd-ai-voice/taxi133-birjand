import type { Driver, DriverStatus } from '@/types';
import { generateId } from '@/utils/id';

export type NewDriverInput = Omit<
  Driver,
  'id' | 'code' | 'joinedAt' | 'totalTrips' | 'completedTrips' | 'cancelledTrips' | 'earningsToday' | 'earningsTotal' | 'rating'
>;

/**
 * driverService — pure functions for driver CRUD & status transitions.
 * Takes/returns plain arrays so it stays framework-agnostic; the store
 * layer is responsible for persistence and re-rendering.
 */
export const driverService = {
  create(drivers: Driver[], input: NewDriverInput): Driver {
    const driver: Driver = {
      ...input,
      id: generateId('drv'),
      code: `D-${(1000 + drivers.length + Math.floor(Math.random() * 90)).toString()}`,
      rating: 5,
      joinedAt: new Date().toISOString(),
      totalTrips: 0,
      completedTrips: 0,
      cancelledTrips: 0,
      earningsToday: 0,
      earningsTotal: 0,
    };
    return driver;
  },

  update(drivers: Driver[], id: string, patch: Partial<Driver>): Driver[] {
    return drivers.map((d) => (d.id === id ? { ...d, ...patch } : d));
  },

  remove(drivers: Driver[], id: string): Driver[] {
    return drivers.filter((d) => d.id !== id);
  },

  setActive(drivers: Driver[], id: string, active: boolean): Driver[] {
    return drivers.map((d) =>
      d.id === id ? { ...d, active, status: active ? d.status : 'INACTIVE' } : d
    );
  },

  setStatus(drivers: Driver[], id: string, status: DriverStatus): Driver[] {
    return drivers.map((d) => (d.id === id ? { ...d, status } : d));
  },

  findById(drivers: Driver[], id: string | null | undefined): Driver | undefined {
    if (!id) return undefined;
    return drivers.find((d) => d.id === id);
  },

  byStation(drivers: Driver[], stationId: string): Driver[] {
    return drivers.filter((d) => d.stationId === stationId);
  },

  fullName(driver: Driver): string {
    return `${driver.firstName} ${driver.lastName}`;
  },

  registerTripCompleted(drivers: Driver[], id: string, fare: number): Driver[] {
    return drivers.map((d) =>
      d.id === id
        ? {
            ...d,
            totalTrips: d.totalTrips + 1,
            completedTrips: d.completedTrips + 1,
            earningsToday: d.earningsToday + fare,
            earningsTotal: d.earningsTotal + fare,
          }
        : d
    );
  },

  registerTripCancelled(drivers: Driver[], id: string): Driver[] {
    return drivers.map((d) =>
      d.id === id ? { ...d, cancelledTrips: d.cancelledTrips + 1 } : d
    );
  },
};
