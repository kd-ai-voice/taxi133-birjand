import { ReactNode } from 'react';
import type { DriverStatus, TripStatus } from '@/types';
import { TRIP_STATUS_LABELS } from '@/types';

type BadgeColor = 'yellow' | 'green' | 'gray' | 'red' | 'black' | 'blue';

interface BadgeProps {
  children: ReactNode;
  color?: BadgeColor;
}

const colorClasses: Record<BadgeColor, string> = {
  yellow: 'bg-brand-yellow-light text-brand-yellow-dark',
  green: 'bg-brand-green-light text-brand-green-dark',
  gray: 'bg-gray-100 text-gray-500',
  red: 'bg-red-50 text-red-500',
  black: 'bg-gray-900 text-white',
  blue: 'bg-blue-50 text-blue-500',
};

export function Badge({ children, color = 'gray' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${colorClasses[color]}`}>
      {children}
    </span>
  );
}

const TRIP_STATUS_COLOR: Record<TripStatus, BadgeColor> = {
  PENDING: 'yellow',
  DRIVER_FOUND: 'blue',
  DRIVER_ON_THE_WAY: 'blue',
  DRIVER_ARRIVED: 'green',
  TRIP_STARTED: 'green',
  COMPLETED: 'gray',
  CANCELLED: 'red',
};

export function TripStatusBadge({ status }: { status: TripStatus }) {
  return <Badge color={TRIP_STATUS_COLOR[status]}>{TRIP_STATUS_LABELS[status]}</Badge>;
}

const DRIVER_STATUS_LABEL: Record<DriverStatus, string> = {
  ONLINE: 'آنلاین',
  OFFLINE: 'آفلاین',
  AVAILABLE: 'آماده دریافت',
  BUSY: 'مشغول',
  INACTIVE: 'غیرفعال',
};
const DRIVER_STATUS_COLOR: Record<DriverStatus, BadgeColor> = {
  ONLINE: 'blue',
  OFFLINE: 'gray',
  AVAILABLE: 'green',
  BUSY: 'yellow',
  INACTIVE: 'red',
};

export function DriverStatusBadge({ status }: { status: DriverStatus }) {
  return <Badge color={DRIVER_STATUS_COLOR[status]}>{DRIVER_STATUS_LABEL[status]}</Badge>;
}
