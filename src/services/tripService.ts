import type { Driver, TaxiRequest, Trip, TripStatus } from '@/types';
import { generateId } from '@/utils/id';
import { priceService } from '@/services/priceService';

export const tripService = {
  fromRequest(request: TaxiRequest, driver: Driver): Trip {
    return {
      id: generateId('trip'),
      requestId: request.id,
      channel: request.channel,
      passengerId: request.passengerId,
      passengerName: request.passengerName,
      passengerPhone: request.passengerPhone,
      driverId: driver.id,
      vehicleId: driver.vehicleId,
      stationId: request.stationId,
      origin: request.origin,
      destination: request.destination,
      distanceKm: request.distanceKm,
      etaMinutes: request.etaMinutes,
      fare: priceService.estimateFare(request.distanceKm),
      status: 'DRIVER_FOUND',
      createdAt: new Date().toISOString(),
    };
  },

  setStatus(trips: Trip[], id: string, status: TripStatus): Trip[] {
    const now = new Date().toISOString();
    return trips.map((t) => {
      if (t.id !== id) return t;
      const patch: Partial<Trip> = { status };
      if (status === 'TRIP_STARTED') patch.startedAt = now;
      if (status === 'COMPLETED') patch.completedAt = now;
      if (status === 'CANCELLED') patch.cancelledAt = now;
      return { ...t, ...patch };
    });
  },

  cancel(trips: Trip[], id: string, reason: string): Trip[] {
    const now = new Date().toISOString();
    return trips.map((t) => (t.id === id ? { ...t, status: 'CANCELLED', cancelledAt: now, cancelReason: reason } : t));
  },

  findById(trips: Trip[], id: string | null | undefined): Trip | undefined {
    if (!id) return undefined;
    return trips.find((t) => t.id === id);
  },

  activeForDriver(trips: Trip[], driverId: string): Trip | undefined {
    return trips.find((t) => t.driverId === driverId && !['COMPLETED', 'CANCELLED'].includes(t.status));
  },

  activeForPassenger(trips: Trip[], passengerId: string): Trip | undefined {
    return trips.find((t) => t.passengerId === passengerId && !['COMPLETED', 'CANCELLED'].includes(t.status));
  },

  historyForDriver(trips: Trip[], driverId: string): Trip[] {
    return trips
      .filter((t) => t.driverId === driverId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  historyForPassenger(trips: Trip[], passengerId: string): Trip[] {
    return trips
      .filter((t) => t.passengerId === passengerId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  todayTrips(trips: Trip[]): Trip[] {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    return trips.filter((t) => new Date(t.createdAt).getTime() >= startOfDay.getTime());
  },
};
