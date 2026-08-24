import { useAppStore } from '@/store/useAppStore';

/** Returns the Passenger record for the currently selected session, if any. */
export function useCurrentPassenger() {
  const passengerId = useAppStore((s) => s.session.passengerId);
  return useAppStore((s) => s.passengers.find((p) => p.id === passengerId));
}

/** Returns the Driver record for the currently selected session, if any. */
export function useCurrentDriver() {
  const driverId = useAppStore((s) => s.session.driverId);
  return useAppStore((s) => s.drivers.find((d) => d.id === driverId));
}
