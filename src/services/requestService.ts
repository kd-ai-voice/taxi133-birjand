import type { LocationPoint, RequestChannel, TaxiRequest, VehicleType } from '@/types';
import { generateId } from '@/utils/id';
import { mapService } from '@/services/mapService';
import { priceService } from '@/services/priceService';
import { estimateEtaMinutes } from '@/utils/distance';

export interface CreateRequestInput {
  channel: RequestChannel;
  passengerId: string | null;
  passengerName: string;
  passengerPhone: string;
  origin: LocationPoint;
  destination: LocationPoint;
  passengerCount: number;
  notes?: string;
  vehicleType: VehicleType;
  stationId: string;
}

export const requestService = {
  create(input: CreateRequestInput): TaxiRequest {
    const distanceKm = Number(mapService.distanceKm(input.origin.coordinates, input.destination.coordinates).toFixed(1)) || 1.5;
    const etaMinutes = Math.round(estimateEtaMinutes(distanceKm));
    return {
      id: generateId('req'),
      channel: input.channel,
      passengerId: input.passengerId,
      passengerName: input.passengerName,
      passengerPhone: input.passengerPhone,
      origin: input.origin,
      destination: input.destination,
      passengerCount: input.passengerCount,
      notes: input.notes,
      vehicleType: input.vehicleType,
      stationId: input.stationId,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      assignedDriverId: null,
      distanceKm,
      etaMinutes,
      estimatedFare: priceService.estimateFare(distanceKm),
      rejectedDriverIds: [],
    };
  },

  update(requests: TaxiRequest[], id: string, patch: Partial<TaxiRequest>): TaxiRequest[] {
    return requests.map((r) => (r.id === id ? { ...r, ...patch } : r));
  },

  remove(requests: TaxiRequest[], id: string): TaxiRequest[] {
    return requests.filter((r) => r.id !== id);
  },

  addRejectedDriver(requests: TaxiRequest[], id: string, driverId: string): TaxiRequest[] {
    return requests.map((r) =>
      r.id === id ? { ...r, rejectedDriverIds: [...r.rejectedDriverIds, driverId], assignedDriverId: null } : r
    );
  },

  pending(requests: TaxiRequest[]): TaxiRequest[] {
    return requests
      .filter((r) => r.status === 'PENDING')
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  },

  active(requests: TaxiRequest[]): TaxiRequest[] {
    return requests.filter((r) => !['COMPLETED', 'CANCELLED'].includes(r.status));
  },
};
