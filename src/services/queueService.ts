import type { Driver, QueueEntry } from '@/types';

/**
 * queueService — implements the station queue (FIFO) rules:
 *
 *  - Each driver belongs to exactly one station.
 *  - Drivers "join" the queue when they become available at their station.
 *  - The next request at a station always goes to the driver at the front
 *    of that station's queue who is ACTIVE + AVAILABLE.
 *  - When a driver accepts/starts a trip, they leave the queue (they are
 *    now BUSY / handling a rider) — see assignDriver / acceptTrip.
 *  - When a driver completes a trip, they re-join the queue at the END
 *    (moveDriverToEnd), never at the front.
 *  - When a driver rejects a request, they are skipped and pushed to the
 *    end of the queue as a mild penalty, and the request moves to
 *    whoever is now at the front.
 *
 * The queue is stored as a flat list of { stationId, driverId, joinedAt }
 * entries; order within a station is determined by joinedAt (ascending).
 */
export const queueService = {
  getQueue(queue: QueueEntry[], stationId: string): QueueEntry[] {
    return queue
      .filter((q) => q.stationId === stationId)
      .sort((a, b) => new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime());
  },

  isInQueue(queue: QueueEntry[], driverId: string): boolean {
    return queue.some((q) => q.driverId === driverId);
  },

  joinQueue(queue: QueueEntry[], stationId: string, driverId: string): QueueEntry[] {
    if (queueService.isInQueue(queue, driverId)) return queue;
    const entry: QueueEntry = { stationId, driverId, joinedAt: new Date().toISOString() };
    return [...queue, entry];
  },

  leaveQueue(queue: QueueEntry[], driverId: string): QueueEntry[] {
    return queue.filter((q) => q.driverId !== driverId);
  },

  /** Moves a driver to the back of their station's queue (used after trip completion). */
  moveDriverToEnd(queue: QueueEntry[], stationId: string, driverId: string): QueueEntry[] {
    const withoutDriver = queueService.leaveQueue(queue, driverId);
    return queueService.joinQueue(withoutDriver, stationId, driverId);
  },

  /** 1-based position of a driver within their station queue, or null if absent. */
  getQueuePosition(queue: QueueEntry[], stationId: string, driverId: string): number | null {
    const ordered = queueService.getQueue(queue, stationId);
    const idx = ordered.findIndex((q) => q.driverId === driverId);
    return idx === -1 ? null : idx + 1;
  },

  /**
   * Returns the driver at the front of the queue for a station who is
   * currently active + available, skipping any drivers already rejected
   * for this specific request.
   */
  getNextDriver(
    queue: QueueEntry[],
    drivers: Driver[],
    stationId: string,
    excludeDriverIds: string[] = []
  ): Driver | null {
    const ordered = queueService.getQueue(queue, stationId);
    for (const entry of ordered) {
      if (excludeDriverIds.includes(entry.driverId)) continue;
      const driver = drivers.find((d) => d.id === entry.driverId);
      if (driver && driver.active && driver.status === 'AVAILABLE') {
        return driver;
      }
    }
    return null;
  },

  /** Assigns a driver to a request: removes them from the queue and marks BUSY. */
  assignDriver(drivers: Driver[], queue: QueueEntry[], driverId: string) {
    const newQueue = queueService.leaveQueue(queue, driverId);
    const newDrivers = drivers.map((d) =>
      d.id === driverId ? { ...d, status: 'BUSY' as const } : d
    );
    return { drivers: newDrivers, queue: newQueue };
  },

  /** A driver accepting a trip is functionally the same as being assigned. */
  acceptTrip(drivers: Driver[], queue: QueueEntry[], driverId: string) {
    return queueService.assignDriver(drivers, queue, driverId);
  },

  /**
   * A driver rejecting a request: they stay AVAILABLE but go to the back
   * of the queue as a light penalty, and are excluded from re-selection
   * for this specific request by the caller (via excludeDriverIds).
   */
  rejectTrip(queue: QueueEntry[], stationId: string, driverId: string): QueueEntry[] {
    return queueService.moveDriverToEnd(queue, stationId, driverId);
  },

  /** On trip completion: driver becomes AVAILABLE again and rejoins at the end of the queue. */
  completeTrip(drivers: Driver[], queue: QueueEntry[], driverId: string, stationId: string) {
    const newDrivers = drivers.map((d) =>
      d.id === driverId ? { ...d, status: 'AVAILABLE' as const } : d
    );
    const newQueue = queueService.moveDriverToEnd(queue, stationId, driverId);
    return { drivers: newDrivers, queue: newQueue };
  },
};
