import type { Vehicle } from '@/types';
import { generateId } from '@/utils/id';

export type NewVehicleInput = Omit<Vehicle, 'id' | 'code'>;

export const vehicleService = {
  create(vehicles: Vehicle[], input: NewVehicleInput): Vehicle {
    return {
      ...input,
      id: generateId('veh'),
      code: `V-${(100 + vehicles.length + Math.floor(Math.random() * 90)).toString()}`,
    };
  },

  update(vehicles: Vehicle[], id: string, patch: Partial<Vehicle>): Vehicle[] {
    return vehicles.map((v) => (v.id === id ? { ...v, ...patch } : v));
  },

  remove(vehicles: Vehicle[], id: string): Vehicle[] {
    return vehicles.filter((v) => v.id !== id);
  },

  findById(vehicles: Vehicle[], id: string | null | undefined): Vehicle | undefined {
    if (!id) return undefined;
    return vehicles.find((v) => v.id === id);
  },

  unassigned(vehicles: Vehicle[]): Vehicle[] {
    return vehicles.filter((v) => !v.driverId);
  },
};
