import type { FareConfig } from '@/types';

export const DEFAULT_FARE_CONFIG: FareConfig = {
  baseFare: 15000,
  perKmRate: 9000,
  currency: 'تومان',
};

export const priceService = {
  /** Base Fare + Distance × Rate, rounded to the nearest 500 Toman. */
  estimateFare(distanceKm: number, config: FareConfig = DEFAULT_FARE_CONFIG): number {
    const raw = config.baseFare + distanceKm * config.perKmRate;
    return Math.round(raw / 500) * 500;
  },
};
