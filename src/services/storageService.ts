// ==========================================================================
// storageService — thin wrapper around window.localStorage.
// Centralizing this makes it trivial to swap for a real API/DB layer later:
// just re-implement get/set/remove against fetch() calls with the same
// signatures and nothing else in the app needs to change.
// ==========================================================================

export const STORAGE_KEYS = {
  drivers: 'taxi133_drivers',
  vehicles: 'taxi133_vehicles',
  stations: 'taxi133_stations',
  trips: 'taxi133_trips',
  requests: 'taxi133_requests',
  passengers: 'taxi133_passengers',
  notifications: 'taxi133_notifications',
  settings: 'taxi133_settings',
  queue: 'taxi133_queue',
  session: 'taxi133_session',
  seeded: 'taxi133_seeded_v1',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

function isBrowser() {
  return typeof window !== 'undefined' && !!window.localStorage;
}

export const storageService = {
  get<T>(key: StorageKey, fallback: T): T {
    if (!isBrowser()) return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw) as T;
    } catch (err) {
      console.error(`storageService.get failed for ${key}`, err);
      return fallback;
    }
  },

  set<T>(key: StorageKey, value: T): void {
    if (!isBrowser()) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.error(`storageService.set failed for ${key}`, err);
    }
  },

  remove(key: StorageKey): void {
    if (!isBrowser()) return;
    window.localStorage.removeItem(key);
  },

  clearAll(): void {
    if (!isBrowser()) return;
    Object.values(STORAGE_KEYS).forEach((k) => window.localStorage.removeItem(k));
  },
};
