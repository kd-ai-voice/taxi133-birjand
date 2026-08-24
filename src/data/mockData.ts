import type {
  Driver,
  Passenger,
  Station,
  Trip,
  TaxiRequest,
  Vehicle,
  VehicleType,
} from '@/types';
import { generateId } from '@/utils/id';
import { estimateEtaMinutes, haversineKm } from '@/utils/distance';

// ---------------------------------------------------------------------------
// Stations — 5 well-known Birjand landmarks (mock coordinates)
// ---------------------------------------------------------------------------
export const STATION_SEED: Station[] = [
  {
    id: 'station_markazi',
    name: 'ایستگاه مرکزی',
    address: 'بیرجند، خیابان مدرس، میدان مرکزی',
    coordinates: { lat: 32.8663, lng: 59.2211 },
    active: true,
  },
  {
    id: 'station_azadi',
    name: 'ایستگاه آزادی',
    address: 'بیرجند، بلوار آزادی',
    coordinates: { lat: 32.8748, lng: 59.2075 },
    active: true,
  },
  {
    id: 'station_daneshgah',
    name: 'ایستگاه دانشگاه',
    address: 'بیرجند، بلوار دانشگاه',
    coordinates: { lat: 32.8558, lng: 59.2298 },
    active: true,
  },
  {
    id: 'station_emam',
    name: 'ایستگاه میدان امام',
    address: 'بیرجند، میدان امام خمینی',
    coordinates: { lat: 32.8712, lng: 59.2159 },
    active: true,
  },
  {
    id: 'station_terminal',
    name: 'ایستگاه ترمینال',
    address: 'بیرجند، بلوار غفاری، ترمینال مسافربری',
    coordinates: { lat: 32.8802, lng: 59.1935 },
    active: true,
  },
];

const STATION_IDS = STATION_SEED.map((s) => s.id);

const FIRST_NAMES = [
  'علی', 'محمد', 'حسین', 'رضا', 'حسن', 'مهدی', 'جواد', 'احمد', 'کریم', 'یوسف',
  'امیر', 'ناصر', 'سعید', 'وحید', 'فرهاد',
];
const LAST_NAMES = [
  'رضایی', 'احمدی', 'کریمی', 'محمدی', 'حسینی', 'نجفی', 'صادقی', 'موسوی',
  'رحیمی', 'قاسمی', 'یوسفی', 'ابراهیمی', 'شریفی', 'اکبری', 'حیدری',
];
const PASSENGER_FIRST = ['زهرا', 'فاطمه', 'مریم', 'سارا', 'نرگس', 'علی', 'محمد', 'امیر', 'رضا', 'حسین'];
const PASSENGER_LAST = ['کاظمی', 'رستمی', 'ابراهیمی', 'طاهری', 'صالحی', 'قربانی', 'نوری', 'رزاقی', 'فروزان', 'دهقان'];

const VEHICLE_MODELS = ['پژو ۲۰۶', 'پراید ۱۳۱', 'سمند LX', 'تیبا ۲', 'دناEF7', 'کوییک', 'رانا'];
const VEHICLE_COLORS = ['سفید', 'نقره‌ای', 'زرد', 'مشکی', 'دودی'];
const VEHICLE_TYPES: VehicleType[] = ['SEDAN', 'SEDAN', 'SEDAN', 'SUV', 'VAN'];

const SAMPLE_ADDRESSES = [
  { label: 'میدان امام', address: 'بیرجند، میدان امام خمینی' },
  { label: 'خیابان مدرس', address: 'بیرجند، خیابان مدرس، نبش کوچه ۱۲' },
  { label: 'بلوار آزادی', address: 'بیرجند، بلوار آزادی، جنب پارک' },
  { label: 'دانشگاه بیرجند', address: 'بیرجند، بلوار دانشگاه، دانشگاه بیرجند' },
  { label: 'ترمینال مسافربری', address: 'بیرجند، بلوار غفاری، ترمینال' },
  { label: 'بیمارستان ولیعصر', address: 'بیرجند، خیابان طالقانی، بیمارستان ولیعصر' },
  { label: 'بازار بزرگ', address: 'بیرجند، بازار سنتی' },
  { label: 'پارک شهدا', address: 'بیرجند، بلوار شهدا، پارک شهدا' },
];

function randomCoordinateNear(base: { lat: number; lng: number }, spread = 0.012) {
  return {
    lat: base.lat + (Math.random() - 0.5) * spread,
    lng: base.lng + (Math.random() - 0.5) * spread,
  };
}

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

const CENTER = { lat: 32.8663, lng: 59.2211 };

// ---------------------------------------------------------------------------
// Vehicles — 15
// ---------------------------------------------------------------------------
export function buildVehicleSeed(): Vehicle[] {
  const vehicles: Vehicle[] = [];
  for (let i = 0; i < 15; i += 1) {
    vehicles.push({
      id: generateId('veh'),
      code: `V-${(100 + i).toString()}`,
      model: pick(VEHICLE_MODELS, i),
      plate: `۱۲ ${pick(['الف', 'ب', 'ج', 'د', 'س'], i)} ${(300 + i * 7).toString()} - ۳۸`,
      color: pick(VEHICLE_COLORS, i),
      year: 1396 + (i % 8),
      type: pick(VEHICLE_TYPES, i),
      driverId: null,
      status: i % 11 === 0 ? 'MAINTENANCE' : 'ACTIVE',
    });
  }
  return vehicles;
}

// ---------------------------------------------------------------------------
// Drivers — 15, distributed across 5 stations (3 each), linked to vehicles
// ---------------------------------------------------------------------------
export function buildDriverSeed(vehicles: Vehicle[]): Driver[] {
  const drivers: Driver[] = [];
  for (let i = 0; i < 15; i += 1) {
    const stationId = STATION_IDS[i % STATION_IDS.length];
    const vehicle = vehicles[i];
    const status = i % 13 === 0 ? 'INACTIVE' : i % 4 === 0 ? 'BUSY' : i % 3 === 0 ? 'OFFLINE' : 'AVAILABLE';
    const driver: Driver = {
      id: generateId('drv'),
      code: `D-${(1000 + i).toString()}`,
      firstName: pick(FIRST_NAMES, i),
      lastName: pick(LAST_NAMES, i),
      phone: `09${(150000000 + i * 137).toString().slice(0, 8)}`,
      licenseNumber: `LC-${(58000 + i * 3).toString()}`,
      rating: Number((3.8 + ((i * 7) % 12) / 10).toFixed(1)),
      stationId,
      vehicleId: vehicle?.id ?? null,
      status,
      active: status !== 'INACTIVE',
      joinedAt: new Date(Date.now() - i * 30 * 24 * 3600 * 1000).toISOString(),
      totalTrips: 40 + i * 6,
      completedTrips: 34 + i * 5,
      cancelledTrips: i % 5,
      earningsToday: (i % 6) * 45000,
      earningsTotal: (40 + i * 6) * 38000,
    };
    drivers.push(driver);
    if (vehicle) vehicle.driverId = driver.id;
  }
  return drivers;
}

// ---------------------------------------------------------------------------
// Passengers — 10
// ---------------------------------------------------------------------------
export function buildPassengerSeed(): Passenger[] {
  const passengers: Passenger[] = [];
  for (let i = 0; i < 10; i += 1) {
    passengers.push({
      id: generateId('pax'),
      firstName: pick(PASSENGER_FIRST, i),
      lastName: pick(PASSENGER_LAST, i),
      phone: `09${(120000000 + i * 219).toString().slice(0, 8)}`,
      rating: Number((4.2 + ((i * 3) % 8) / 10).toFixed(1)),
      savedPlaces: [
        {
          id: generateId('place'),
          label: 'خانه',
          address: pick(SAMPLE_ADDRESSES, i).address,
          coordinates: randomCoordinateNear(CENTER),
        },
        {
          id: generateId('place'),
          label: 'محل کار',
          address: pick(SAMPLE_ADDRESSES, i + 3).address,
          coordinates: randomCoordinateNear(CENTER),
        },
      ],
      createdAt: new Date(Date.now() - i * 20 * 24 * 3600 * 1000).toISOString(),
    });
  }
  return passengers;
}

// ---------------------------------------------------------------------------
// Trips — 20 historical trips spread over the last 6 days
// ---------------------------------------------------------------------------
export function buildTripSeed(drivers: Driver[], passengers: Passenger[]): Trip[] {
  const trips: Trip[] = [];
  const statuses: Trip['status'][] = [
    'COMPLETED', 'COMPLETED', 'COMPLETED', 'COMPLETED', 'COMPLETED',
    'COMPLETED', 'COMPLETED', 'CANCELLED', 'COMPLETED', 'COMPLETED',
  ];
  for (let i = 0; i < 20; i += 1) {
    const driver = drivers[i % drivers.length];
    const passenger = passengers[i % passengers.length];
    const originAddr = pick(SAMPLE_ADDRESSES, i);
    const destAddr = pick(SAMPLE_ADDRESSES, i + 4);
    const originCoord = randomCoordinateNear(CENTER);
    const destCoord = randomCoordinateNear(CENTER);
    const distanceKm = Number(haversineKm(originCoord, destCoord).toFixed(1)) || 2.4;
    const status = pick(statuses, i);
    const createdAt = new Date(Date.now() - i * 5.5 * 3600 * 1000).toISOString();
    trips.push({
      id: generateId('trip'),
      requestId: generateId('req'),
      channel: i % 4 === 0 ? 'PHONE' : 'ONLINE',
      passengerId: passenger.id,
      passengerName: `${passenger.firstName} ${passenger.lastName}`,
      passengerPhone: passenger.phone,
      driverId: driver.id,
      vehicleId: driver.vehicleId,
      stationId: driver.stationId ?? STATION_IDS[0],
      origin: { label: originAddr.label, address: originAddr.address, coordinates: originCoord },
      destination: { label: destAddr.label, address: destAddr.address, coordinates: destCoord },
      distanceKm,
      etaMinutes: Math.round(estimateEtaMinutes(distanceKm)),
      fare: Math.round(15000 + distanceKm * 9000),
      status,
      createdAt,
      startedAt: status !== 'CANCELLED' ? createdAt : undefined,
      completedAt: status === 'COMPLETED' ? new Date(Date.parse(createdAt) + 20 * 60000).toISOString() : undefined,
      cancelledAt: status === 'CANCELLED' ? new Date(Date.parse(createdAt) + 3 * 60000).toISOString() : undefined,
      cancelReason: status === 'CANCELLED' ? 'مسافر انصراف داد' : undefined,
    });
  }
  return trips;
}

// ---------------------------------------------------------------------------
// Requests — 10 pending / in-progress requests
// ---------------------------------------------------------------------------
export function buildRequestSeed(passengers: Passenger[]): TaxiRequest[] {
  const requests: TaxiRequest[] = [];
  const statuses: TaxiRequest['status'][] = [
    'PENDING', 'PENDING', 'DRIVER_FOUND', 'DRIVER_ON_THE_WAY', 'PENDING',
    'DRIVER_ARRIVED', 'PENDING', 'TRIP_STARTED', 'PENDING', 'PENDING',
  ];
  for (let i = 0; i < 10; i += 1) {
    const passenger = passengers[i % passengers.length];
    const originAddr = pick(SAMPLE_ADDRESSES, i + 1);
    const destAddr = pick(SAMPLE_ADDRESSES, i + 5);
    const originCoord = randomCoordinateNear(CENTER);
    const destCoord = randomCoordinateNear(CENTER);
    const distanceKm = Number(haversineKm(originCoord, destCoord).toFixed(1)) || 3.1;
    requests.push({
      id: generateId('req'),
      channel: i % 3 === 0 ? 'PHONE' : 'ONLINE',
      passengerId: passenger.id,
      passengerName: `${passenger.firstName} ${passenger.lastName}`,
      passengerPhone: passenger.phone,
      origin: { label: originAddr.label, address: originAddr.address, coordinates: originCoord },
      destination: { label: destAddr.label, address: destAddr.address, coordinates: destCoord },
      passengerCount: 1 + (i % 3),
      vehicleType: i % 5 === 0 ? 'SUV' : 'SEDAN',
      stationId: STATION_IDS[i % STATION_IDS.length],
      status: pick(statuses, i),
      createdAt: new Date(Date.now() - i * 6 * 60000).toISOString(),
      assignedDriverId: null,
      distanceKm,
      etaMinutes: Math.round(estimateEtaMinutes(distanceKm)),
      estimatedFare: Math.round(15000 + distanceKm * 9000),
      rejectedDriverIds: [],
    });
  }
  return requests;
}

export const SAMPLE_ADDRESS_BOOK = SAMPLE_ADDRESSES;
export const MOCK_CENTER = CENTER;
