import { create } from 'zustand';
import type {
  AppNotification,
  AppSettings,
  Driver,
  Passenger,
  QueueEntry,
  Station,
  TaxiRequest,
  Trip,
  ToastItem,
  ToastVariant,
  UserRole,
  Vehicle,
} from '@/types';
import { STORAGE_KEYS, storageService } from '@/services/storageService';
import {
  STATION_SEED,
  buildDriverSeed,
  buildPassengerSeed,
  buildRequestSeed,
  buildTripSeed,
  buildVehicleSeed,
} from '@/data/mockData';
import { driverService } from '@/services/driverService';
import { vehicleService } from '@/services/vehicleService';
import { stationService } from '@/services/stationService';
import { queueService } from '@/services/queueService';
import { requestService, type CreateRequestInput } from '@/services/requestService';
import { tripService } from '@/services/tripService';
import { notificationService } from '@/services/notificationService';
import { passengerService } from '@/services/passengerService';
import { DEFAULT_FARE_CONFIG } from '@/services/priceService';
import { generateId } from '@/utils/id';

// ---------------------------------------------------------------------------
// Session (who is "logged in" right now — no real auth, just role selection)
// ---------------------------------------------------------------------------
export interface Session {
  role: UserRole | null;
  passengerId: string | null;
  driverId: string | null;
}

const DEFAULT_SETTINGS: AppSettings = {
  appName: 'تاکسی ۱۳۳ بیرجند',
  appNameEn: 'Taxi 133 Birjand',
  notificationsEnabled: true,
  theme: 'light',
  fare: DEFAULT_FARE_CONFIG,
  version: '1.0.0',
};

interface AppState {
  drivers: Driver[];
  vehicles: Vehicle[];
  stations: Station[];
  trips: Trip[];
  requests: TaxiRequest[];
  passengers: Passenger[];
  notifications: AppNotification[];
  queue: QueueEntry[];
  settings: AppSettings;
  session: Session;
  toasts: ToastItem[];
  hydrated: boolean;

  // bootstrap
  hydrate: () => void;
  resetAllData: () => void;

  // session
  selectRole: (role: UserRole, opts?: { passengerId?: string; driverId?: string }) => void;
  logout: () => void;

  // toasts
  pushToast: (message: string, variant?: ToastVariant) => void;
  dismissToast: (id: string) => void;

  // notifications
  notify: (audience: AppNotification['audience'], title: string, message: string, audienceId?: string | null) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (audience: AppNotification['audience'], audienceId?: string | null) => void;

  // drivers
  addDriver: (input: Parameters<typeof driverService.create>[1]) => void;
  updateDriver: (id: string, patch: Partial<Driver>) => void;
  removeDriver: (id: string) => void;
  setDriverActive: (id: string, active: boolean) => void;

  // driver station/queue operations
  driverEnterStation: (driverId: string, stationId: string) => void;
  driverExitStation: (driverId: string) => void;
  driverGoAvailable: (driverId: string) => void;
  driverGoOffline: (driverId: string) => void;

  // vehicles
  addVehicle: (input: Parameters<typeof vehicleService.create>[1]) => void;
  updateVehicle: (id: string, patch: Partial<Vehicle>) => void;
  removeVehicle: (id: string) => void;

  // stations
  addStation: (input: Parameters<typeof stationService.create>[0]) => void;
  updateStation: (id: string, patch: Partial<Station>) => void;
  removeStation: (id: string) => void;

  // requests / trips (the core end-to-end flow)
  createRequest: (input: CreateRequestInput) => TaxiRequest;
  dispatchRequest: (requestId: string) => void; // finds next driver & assigns
  driverAcceptRequest: (requestId: string, driverId: string) => void;
  driverRejectRequest: (requestId: string, driverId: string) => void;
  driverArrivedAtOrigin: (tripId: string) => void;
  startTrip: (tripId: string) => void;
  completeTrip: (tripId: string) => void;
  cancelTrip: (tripId: string, reason: string) => void;
  cancelRequest: (requestId: string, reason: string) => void;

  // passengers
  addSavedPlace: (passengerId: string, place: Parameters<typeof passengerService.addSavedPlace>[2]) => void;

  // settings
  updateSettings: (patch: Partial<AppSettings>) => void;
}

function persist<K extends keyof typeof STORAGE_KEYS>(key: K, value: unknown) {
  storageService.set(STORAGE_KEYS[key], value as never);
}

export const useAppStore = create<AppState>((set, get) => ({
  drivers: [],
  vehicles: [],
  stations: [],
  trips: [],
  requests: [],
  passengers: [],
  notifications: [],
  queue: [],
  settings: DEFAULT_SETTINGS,
  session: { role: null, passengerId: null, driverId: null },
  toasts: [],
  hydrated: false,

  hydrate: () => {
    const alreadySeeded = storageService.get(STORAGE_KEYS.seeded, false);

    if (!alreadySeeded) {
      const vehicles = buildVehicleSeed();
      const drivers = buildDriverSeed(vehicles);
      const passengers = buildPassengerSeed();
      const trips = buildTripSeed(drivers, passengers);
      const requests = buildRequestSeed(passengers);
      const queue: QueueEntry[] = drivers
        .filter((d) => d.status === 'AVAILABLE')
        .map((d) => ({ stationId: d.stationId as string, driverId: d.id, joinedAt: d.joinedAt }));

      storageService.set(STORAGE_KEYS.stations, STATION_SEED);
      storageService.set(STORAGE_KEYS.vehicles, vehicles);
      storageService.set(STORAGE_KEYS.drivers, drivers);
      storageService.set(STORAGE_KEYS.passengers, passengers);
      storageService.set(STORAGE_KEYS.trips, trips);
      storageService.set(STORAGE_KEYS.requests, requests);
      storageService.set(STORAGE_KEYS.queue, queue);
      storageService.set(STORAGE_KEYS.notifications, []);
      storageService.set(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
      storageService.set(STORAGE_KEYS.seeded, true);
    }

    set({
      stations: storageService.get(STORAGE_KEYS.stations, STATION_SEED),
      vehicles: storageService.get(STORAGE_KEYS.vehicles, []),
      drivers: storageService.get(STORAGE_KEYS.drivers, []),
      passengers: storageService.get(STORAGE_KEYS.passengers, []),
      trips: storageService.get(STORAGE_KEYS.trips, []),
      requests: storageService.get(STORAGE_KEYS.requests, []),
      queue: storageService.get(STORAGE_KEYS.queue, []),
      notifications: storageService.get(STORAGE_KEYS.notifications, []),
      settings: storageService.get(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
      session: storageService.get(STORAGE_KEYS.session, { role: null, passengerId: null, driverId: null }),
      hydrated: true,
    });
  },

  resetAllData: () => {
    storageService.clearAll();
    set({ hydrated: false });
    get().hydrate();
  },

  selectRole: (role, opts) => {
    const session: Session = {
      role,
      passengerId: opts?.passengerId ?? get().passengers[0]?.id ?? null,
      driverId: opts?.driverId ?? get().drivers.find((d) => d.status !== 'INACTIVE')?.id ?? null,
    };
    persist('session', session);
    set({ session });
  },

  logout: () => {
    const session: Session = { role: null, passengerId: null, driverId: null };
    persist('session', session);
    set({ session });
  },

  pushToast: (message, variant = 'info') => {
    const toast: ToastItem = { id: generateId('toast'), message, variant };
    set((s) => ({ toasts: [...s.toasts, toast] }));
    setTimeout(() => get().dismissToast(toast.id), 3600);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  notify: (audience, title, message, audienceId) => {
    const n = notificationService.create(audience, title, message, audienceId);
    set((s) => {
      const notifications = [n, ...s.notifications];
      persist('notifications', notifications);
      return { notifications };
    });
  },
  markNotificationRead: (id) =>
    set((s) => {
      const notifications = notificationService.markRead(s.notifications, id);
      persist('notifications', notifications);
      return { notifications };
    }),
  markAllNotificationsRead: (audience, audienceId) =>
    set((s) => {
      const notifications = notificationService.markAllRead(s.notifications, audience, audienceId);
      persist('notifications', notifications);
      return { notifications };
    }),

  // --------------------------- Drivers -------------------------------------
  addDriver: (input) =>
    set((s) => {
      const driver = driverService.create(s.drivers, input);
      const drivers = [...s.drivers, driver];
      persist('drivers', drivers);
      return { drivers };
    }),
  updateDriver: (id, patch) =>
    set((s) => {
      const drivers = driverService.update(s.drivers, id, patch);
      persist('drivers', drivers);
      return { drivers };
    }),
  removeDriver: (id) =>
    set((s) => {
      const drivers = driverService.remove(s.drivers, id);
      const queue = queueService.leaveQueue(s.queue, id);
      persist('drivers', drivers);
      persist('queue', queue);
      return { drivers, queue };
    }),
  setDriverActive: (id, active) =>
    set((s) => {
      const drivers = driverService.setActive(s.drivers, id, active);
      const queue = active ? s.queue : queueService.leaveQueue(s.queue, id);
      persist('drivers', drivers);
      persist('queue', queue);
      return { drivers, queue };
    }),

  driverEnterStation: (driverId, stationId) =>
    set((s) => {
      const drivers = driverService.update(s.drivers, driverId, { stationId, status: 'ONLINE' });
      persist('drivers', drivers);
      return { drivers };
    }),
  driverExitStation: (driverId) =>
    set((s) => {
      const drivers = driverService.setStatus(s.drivers, driverId, 'OFFLINE');
      const queue = queueService.leaveQueue(s.queue, driverId);
      persist('drivers', drivers);
      persist('queue', queue);
      return { drivers, queue };
    }),
  driverGoAvailable: (driverId) =>
    set((s) => {
      const driver = driverService.findById(s.drivers, driverId);
      if (!driver || !driver.stationId) return {};
      const drivers = driverService.setStatus(s.drivers, driverId, 'AVAILABLE');
      const queue = queueService.joinQueue(s.queue, driver.stationId, driverId);
      persist('drivers', drivers);
      persist('queue', queue);
      return { drivers, queue };
    }),
  driverGoOffline: (driverId) =>
    set((s) => {
      const drivers = driverService.setStatus(s.drivers, driverId, 'OFFLINE');
      const queue = queueService.leaveQueue(s.queue, driverId);
      persist('drivers', drivers);
      persist('queue', queue);
      return { drivers, queue };
    }),

  // --------------------------- Vehicles -------------------------------------
  addVehicle: (input) =>
    set((s) => {
      const vehicle = vehicleService.create(s.vehicles, input);
      const vehicles = [...s.vehicles, vehicle];
      persist('vehicles', vehicles);
      return { vehicles };
    }),
  updateVehicle: (id, patch) =>
    set((s) => {
      const vehicles = vehicleService.update(s.vehicles, id, patch);
      persist('vehicles', vehicles);
      return { vehicles };
    }),
  removeVehicle: (id) =>
    set((s) => {
      const vehicles = vehicleService.remove(s.vehicles, id);
      persist('vehicles', vehicles);
      return { vehicles };
    }),

  // --------------------------- Stations -------------------------------------
  addStation: (input) =>
    set((s) => {
      const station = stationService.create(input);
      const stations = [...s.stations, station];
      persist('stations', stations);
      return { stations };
    }),
  updateStation: (id, patch) =>
    set((s) => {
      const stations = stationService.update(s.stations, id, patch);
      persist('stations', stations);
      return { stations };
    }),
  removeStation: (id) =>
    set((s) => {
      const stations = stationService.remove(s.stations, id);
      persist('stations', stations);
      return { stations };
    }),

  // --------------------------- Requests / Trips (E2E flow) -------------------
  createRequest: (input) => {
    const request = requestService.create(input);
    set((s) => {
      const requests = [request, ...s.requests];
      persist('requests', requests);
      return { requests };
    });
    get().notify('OPERATOR', 'درخواست جدید', `درخواست جدید از ${input.passengerName} ثبت شد.`);
    // Try immediate dispatch (mimics an operator/auto-dispatch picking it up)
    setTimeout(() => get().dispatchRequest(request.id), 900);
    return request;
  },

  dispatchRequest: (requestId) => {
    const s = get();
    const request = s.requests.find((r) => r.id === requestId);
    if (!request || request.status !== 'PENDING') return;
    const nextDriver = queueService.getNextDriver(s.queue, s.drivers, request.stationId, request.rejectedDriverIds);
    if (!nextDriver) {
      get().pushToast('در حال حاضر راننده آزادی در این ایستگاه موجود نیست.', 'warning');
      return;
    }
    set((st) => {
      const requests = requestService.update(st.requests, requestId, {
        status: 'DRIVER_FOUND',
        assignedDriverId: nextDriver.id,
      });
      persist('requests', requests);
      return { requests };
    });
    get().notify(
      'PASSENGER',
      'راننده پیدا شد',
      `${nextDriver.firstName} ${nextDriver.lastName} سفر شما را دریافت کرد.`,
      request.passengerId
    );
    get().notify('DRIVER', 'درخواست جدید', 'یک درخواست سفر جدید برای شما ثبت شد.', nextDriver.id);
  },

  driverAcceptRequest: (requestId, driverId) => {
    const s = get();
    const request = s.requests.find((r) => r.id === requestId);
    const driver = driverService.findById(s.drivers, driverId);
    if (!request || !driver) return;

    const { drivers, queue } = queueService.acceptTrip(s.drivers, s.queue, driverId);
    const trip = tripService.fromRequest(request, driver);

    set((st) => {
      const requests = requestService.update(st.requests, requestId, { status: 'DRIVER_ON_THE_WAY' });
      const trips = [trip, ...st.trips];
      persist('drivers', drivers);
      persist('queue', queue);
      persist('requests', requests);
      persist('trips', trips);
      return { drivers, queue, requests, trips };
    });
    get().notify('PASSENGER', 'راننده در مسیر', 'راننده در مسیر رسیدن به شماست.', request.passengerId);
  },

  driverRejectRequest: (requestId, driverId) => {
    const s = get();
    const request = s.requests.find((r) => r.id === requestId);
    if (!request) return;
    const queue = queueService.rejectTrip(s.queue, request.stationId, driverId);
    set(() => {
      const requests = requestService.addRejectedDriver(s.requests, requestId, driverId);
      const resetRequests = requestService.update(requests, requestId, { status: 'PENDING' });
      persist('queue', queue);
      persist('requests', resetRequests);
      return { queue, requests: resetRequests };
    });
    get().pushToast('درخواست رد شد و به راننده بعدی منتقل می‌شود.', 'info');
    setTimeout(() => get().dispatchRequest(requestId), 700);
  },

  driverArrivedAtOrigin: (tripId) =>
    set((s) => {
      const trips = tripService.setStatus(s.trips, tripId, 'DRIVER_ARRIVED');
      const trip = trips.find((t) => t.id === tripId);
      if (trip?.requestId) {
        const requests = requestService.update(s.requests, trip.requestId, { status: 'DRIVER_ARRIVED' });
        persist('requests', requests);
        persist('trips', trips);
        return { trips, requests };
      }
      persist('trips', trips);
      return { trips };
    }),

  startTrip: (tripId) => {
    set((s) => {
      const trips = tripService.setStatus(s.trips, tripId, 'TRIP_STARTED');
      const trip = trips.find((t) => t.id === tripId);
      const requests = trip?.requestId
        ? requestService.update(s.requests, trip.requestId, { status: 'TRIP_STARTED' })
        : s.requests;
      persist('trips', trips);
      persist('requests', requests);
      return { trips, requests };
    });
    const trip = get().trips.find((t) => t.id === tripId);
    if (trip) get().notify('PASSENGER', 'سفر آغاز شد', 'سفر شما با موفقیت آغاز شد.', trip.passengerId);
  },

  completeTrip: (tripId) => {
    const s = get();
    const trip = s.trips.find((t) => t.id === tripId);
    if (!trip) return;
    const driver = driverService.findById(s.drivers, trip.driverId);
    const { drivers, queue } = queueService.completeTrip(s.drivers, s.queue, trip.driverId, driver?.stationId ?? '');
    const driversWithEarnings = driverService.registerTripCompleted(drivers, trip.driverId, trip.fare);

    set(() => {
      const trips = tripService.setStatus(s.trips, tripId, 'COMPLETED');
      const requests = trip.requestId
        ? requestService.update(s.requests, trip.requestId, { status: 'COMPLETED' })
        : s.requests;
      persist('trips', trips);
      persist('requests', requests);
      persist('drivers', driversWithEarnings);
      persist('queue', queue);
      return { trips, requests, drivers: driversWithEarnings, queue };
    });
    get().notify('PASSENGER', 'سفر پایان یافت', 'امیدواریم سفر خوبی داشته باشید!', trip.passengerId);
  },

  cancelTrip: (tripId, reason) => {
    const s = get();
    const trip = s.trips.find((t) => t.id === tripId);
    if (!trip) return;
    const driver = driverService.findById(s.drivers, trip.driverId);
    const driversAfterCancel = driverService.registerTripCancelled(s.drivers, trip.driverId);
    const { drivers, queue } = queueService.completeTrip(driversAfterCancel, s.queue, trip.driverId, driver?.stationId ?? '');

    set(() => {
      const trips = tripService.cancel(s.trips, tripId, reason);
      const requests = trip.requestId ? requestService.update(s.requests, trip.requestId, { status: 'CANCELLED' }) : s.requests;
      persist('trips', trips);
      persist('requests', requests);
      persist('drivers', drivers);
      persist('queue', queue);
      return { trips, requests, drivers, queue };
    });
  },

  cancelRequest: (requestId, reason) =>
    set((s) => {
      const requests = requestService.update(s.requests, requestId, { status: 'CANCELLED' });
      persist('requests', requests);
      get().pushToast(`درخواست لغو شد: ${reason}`, 'info');
      return { requests };
    }),

  // --------------------------- Passengers -------------------------------------
  addSavedPlace: (passengerId, place) =>
    set((s) => {
      const passengers = passengerService.addSavedPlace(s.passengers, passengerId, place);
      persist('passengers', passengers);
      return { passengers };
    }),

  // --------------------------- Settings -------------------------------------
  updateSettings: (patch) =>
    set((s) => {
      const settings = { ...s.settings, ...patch };
      persist('settings', settings);
      return { settings };
    }),
}));
