import type { Driver, Station, Trip } from '@/types';
import { tripService } from '@/services/tripService';
import { toFaDigits } from '@/utils/format';

export interface TripReport {
  total: number;
  completed: number;
  cancelled: number;
  pending: number;
  online: number;
  phone: number;
}

export interface DriverReport {
  driverId: string;
  name: string;
  totalTrips: number;
  completedTrips: number;
  cancelledTrips: number;
  rating: number;
}

export interface StationReport {
  stationId: string;
  name: string;
  driverCount: number;
  tripCount: number;
  avgTripsPerDriver: number;
}

const WEEKDAY_LABELS = ['یک', 'دو', 'سه', 'چهار', 'پنج', 'جمعه', 'شنبه'];

export const reportService = {
  tripReport(trips: Trip[]): TripReport {
    return {
      total: trips.length,
      completed: trips.filter((t) => t.status === 'COMPLETED').length,
      cancelled: trips.filter((t) => t.status === 'CANCELLED').length,
      pending: trips.filter((t) => !['COMPLETED', 'CANCELLED'].includes(t.status)).length,
      online: trips.filter((t) => t.channel === 'ONLINE').length,
      phone: trips.filter((t) => t.channel === 'PHONE').length,
    };
  },

  driverReport(drivers: Driver[]): DriverReport[] {
    return drivers
      .map((d) => ({
        driverId: d.id,
        name: `${d.firstName} ${d.lastName}`,
        totalTrips: d.totalTrips,
        completedTrips: d.completedTrips,
        cancelledTrips: d.cancelledTrips,
        rating: d.rating,
      }))
      .sort((a, b) => b.completedTrips - a.completedTrips);
  },

  stationReport(stations: Station[], drivers: Driver[], trips: Trip[]): StationReport[] {
    return stations.map((s) => {
      const driverCount = drivers.filter((d) => d.stationId === s.id).length;
      const tripCount = trips.filter((t) => t.stationId === s.id).length;
      return {
        stationId: s.id,
        name: s.name,
        driverCount,
        tripCount,
        avgTripsPerDriver: driverCount > 0 ? Number((tripCount / driverCount).toFixed(1)) : 0,
      };
    });
  },

  /** Last 7 days of trip counts, split by channel, for the admin chart. */
  dailyTripSeries(trips: Trip[]) {
    const days: { key: string; label: string; online: number; phone: number; total: number }[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const nextDay = new Date(d);
      nextDay.setDate(d.getDate() + 1);
      const dayTrips = trips.filter((t) => {
        const ts = new Date(t.createdAt).getTime();
        return ts >= d.getTime() && ts < nextDay.getTime();
      });
      days.push({
        key: d.toISOString(),
        label: toFaDigits(WEEKDAY_LABELS[d.getDay()]),
        online: dayTrips.filter((t) => t.channel === 'ONLINE').length,
        phone: dayTrips.filter((t) => t.channel === 'PHONE').length,
        total: dayTrips.length,
      });
    }
    return days;
  },

  kpis(drivers: Driver[], trips: Trip[], pendingRequestsCount: number) {
    const todayTrips = tripService.todayTrips(trips);
    return {
      totalDrivers: drivers.length,
      activeDrivers: drivers.filter((d) => d.active).length,
      availableDrivers: drivers.filter((d) => d.status === 'AVAILABLE').length,
      busyDrivers: drivers.filter((d) => d.status === 'BUSY').length,
      tripsToday: todayTrips.length,
      completedTrips: todayTrips.filter((t) => t.status === 'COMPLETED').length,
      pendingRequests: pendingRequestsCount,
    };
  },
};
