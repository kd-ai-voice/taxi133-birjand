import type { Passenger, SavedPlace } from '@/types';
import { generateId } from '@/utils/id';

export const passengerService = {
  findById(passengers: Passenger[], id: string | null | undefined): Passenger | undefined {
    if (!id) return undefined;
    return passengers.find((p) => p.id === id);
  },

  fullName(passenger: Passenger): string {
    return `${passenger.firstName} ${passenger.lastName}`;
  },

  addSavedPlace(passengers: Passenger[], passengerId: string, place: Omit<SavedPlace, 'id'>): Passenger[] {
    return passengers.map((p) =>
      p.id === passengerId
        ? { ...p, savedPlaces: [...p.savedPlaces, { ...place, id: generateId('place') }] }
        : p
    );
  },

  removeSavedPlace(passengers: Passenger[], passengerId: string, placeId: string): Passenger[] {
    return passengers.map((p) =>
      p.id === passengerId
        ? { ...p, savedPlaces: p.savedPlaces.filter((pl) => pl.id !== placeId) }
        : p
    );
  },
};
