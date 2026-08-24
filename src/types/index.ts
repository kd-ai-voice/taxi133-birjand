// ==========================================================================
// تاکسی ۱۳۳ بیرجند — Core Type Definitions
// ==========================================================================

export type UserRole = 'PASSENGER' | 'DRIVER' | 'OPERATOR' | 'ADMIN';

// ----------------------------- Driver -------------------------------------

export type DriverStatus = 'ONLINE' | 'OFFLINE' | 'AVAILABLE' | 'BUSY' | 'INACTIVE';

export interface Driver {
  id: string;
  code: string;
  firstName: string;
  lastName: string;
  phone: string;
  licenseNumber: string;
  avatarUrl?: string;
  rating: number;
  stationId: string | null;
  vehicleId: string | null;
  status: DriverStatus;
  active: boolean;
  joinedAt: string;
  totalTrips: number;
  completedTrips: number;
  cancelledTrips: number;
  earningsToday: number;
  earningsTotal: number;
}

// ----------------------------- Vehicle -------------------------------------

export type VehicleStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';
export type VehicleType = 'SEDAN' | 'SUV' | 'VAN';

export interface Vehicle {
  id: string;
  code: string;
  model: string;
  plate: string;
  color: string;
  year: number;
  type: VehicleType;
  driverId: string | null;
  status: VehicleStatus;
}

// ----------------------------- Station -------------------------------------

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Station {
  id: string;
  name: string;
  address: string;
  coordinates: Coordinates;
  active: boolean;
}

// ----------------------------- Passenger ------------------------------------

export interface SavedPlace {
  id: string;
  label: string;
  address: string;
  coordinates: Coordinates;
}

export interface Passenger {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  rating: number;
  savedPlaces: SavedPlace[];
  createdAt: string;
}

// ----------------------------- Trip / Request -------------------------------

export type RequestChannel = 'ONLINE' | 'PHONE';

export type TripStatus =
  | 'PENDING'
  | 'DRIVER_FOUND'
  | 'DRIVER_ON_THE_WAY'
  | 'DRIVER_ARRIVED'
  | 'TRIP_STARTED'
  | 'COMPLETED'
  | 'CANCELLED';

export const TRIP_STATUS_LABELS: Record<TripStatus, string> = {
  PENDING: 'در انتظار راننده',
  DRIVER_FOUND: 'راننده پیدا شد',
  DRIVER_ON_THE_WAY: 'راننده در مسیر',
  DRIVER_ARRIVED: 'راننده رسید',
  TRIP_STARTED: 'سفر شروع شد',
  COMPLETED: 'سفر پایان یافت',
  CANCELLED: 'لغو شد',
};

export interface LocationPoint {
  label: string;
  address: string;
  coordinates: Coordinates;
}

export interface TaxiRequest {
  id: string;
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
  status: TripStatus;
  createdAt: string;
  assignedDriverId?: string | null;
  distanceKm: number;
  etaMinutes: number;
  estimatedFare: number;
  rejectedDriverIds: string[];
}

export interface Trip {
  id: string;
  requestId: string;
  channel: RequestChannel;
  passengerId: string | null;
  passengerName: string;
  passengerPhone: string;
  driverId: string;
  vehicleId: string | null;
  stationId: string;
  origin: LocationPoint;
  destination: LocationPoint;
  distanceKm: number;
  etaMinutes: number;
  fare: number;
  status: TripStatus;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  cancelReason?: string;
}

// ----------------------------- Queue -----------------------------------------

export interface QueueEntry {
  stationId: string;
  driverId: string;
  joinedAt: string;
}

// ----------------------------- Notifications ---------------------------------

export type NotificationAudience = 'PASSENGER' | 'DRIVER' | 'OPERATOR' | 'ADMIN';

export interface AppNotification {
  id: string;
  audience: NotificationAudience;
  audienceId?: string | null;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  icon?: string;
}

// ----------------------------- Settings ---------------------------------------

export interface FareConfig {
  baseFare: number;
  perKmRate: number;
  currency: string;
}

export interface AppSettings {
  appName: string;
  appNameEn: string;
  notificationsEnabled: boolean;
  theme: 'light' | 'dark';
  fare: FareConfig;
  version: string;
}

// ----------------------------- Toast ------------------------------------------

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  message: string;
}
