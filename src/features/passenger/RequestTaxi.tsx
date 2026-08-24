import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Navigation, Star, Bookmark, ChevronLeft, ChevronRight, Car, Users } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { MockMap } from '@/components/common/MockMap';
import { useAppStore } from '@/store/useAppStore';
import { useCurrentPassenger } from '@/hooks/useSessionEntities';
import { SAMPLE_ADDRESS_BOOK } from '@/data/mockData';
import { mapService } from '@/services/mapService';
import { priceService } from '@/services/priceService';
import { estimateEtaMinutes } from '@/utils/distance';
import { formatCurrency, formatDistance, formatMinutes } from '@/utils/format';
import type { LocationPoint, VehicleType, Coordinates } from '@/types';

type Step = 'origin' | 'destination' | 'summary';

function nearestStationId(stations: ReturnType<typeof useAppStore.getState>['stations'], coord: Coordinates) {
  let best = stations[0];
  let bestDist = Infinity;
  for (const s of stations) {
    const d = mapService.distanceKm(coord, s.coordinates);
    if (d < bestDist) {
      bestDist = d;
      best = s;
    }
  }
  return best?.id ?? '';
}

export function RequestTaxi() {
  const navigate = useNavigate();
  const passenger = useCurrentPassenger();
  const stations = useAppStore((s) => s.stations);
  const createRequest = useAppStore((s) => s.createRequest);
  const pushToast = useAppStore((s) => s.pushToast);

  const [step, setStep] = useState<Step>('origin');
  const [origin, setOrigin] = useState<LocationPoint | null>(null);
  const [destination, setDestination] = useState<LocationPoint | null>(null);
  const [vehicleType, setVehicleType] = useState<VehicleType>('SEDAN');
  const [passengerCount, setPassengerCount] = useState(1);
  const [pickCoord, setPickCoord] = useState<Coordinates | null>(null);

  const distanceKm = useMemo(() => {
    if (!origin || !destination) return 0;
    return Number(mapService.distanceKm(origin.coordinates, destination.coordinates).toFixed(1)) || 1.2;
  }, [origin, destination]);
  const etaMinutes = Math.round(estimateEtaMinutes(distanceKm));
  const estimatedFare = priceService.estimateFare(distanceKm);

  function useMockCurrentLocation() {
    const coord = mapService.getMockUserLocation();
    setOrigin({ label: 'موقعیت فعلی', address: 'موقعیت فعلی شما (شبیه‌سازی‌شده)', coordinates: coord });
  }

  function pickFromMap(coord: Coordinates) {
    setPickCoord(coord);
    const point: LocationPoint = { label: 'نقطه انتخابی روی نقشه', address: 'مکان انتخاب‌شده روی نقشه', coordinates: coord };
    if (step === 'origin') setOrigin(point);
    else setDestination(point);
  }

  function pickSaved(label: string, address: string, coordinates: Coordinates) {
    const point: LocationPoint = { label, address, coordinates };
    if (step === 'origin') setOrigin(point);
    else setDestination(point);
  }

  function pickSampleAddress(label: string, address: string) {
    const coordinates = mapService.getMockUserLocation();
    const point: LocationPoint = { label, address, coordinates };
    if (step === 'origin') setOrigin(point);
    else setDestination(point);
  }

  function goNext() {
    if (step === 'origin') {
      if (!origin) return pushToast('لطفاً مبدا را انتخاب کنید', 'warning');
      setPickCoord(null);
      setStep('destination');
    } else if (step === 'destination') {
      if (!destination) return pushToast('لطفاً مقصد را انتخاب کنید', 'warning');
      setPickCoord(null);
      setStep('summary');
    }
  }

  function confirmRequest() {
    if (!origin || !destination) return;
    const stationId = nearestStationId(stations, origin.coordinates);
    createRequest({
      channel: 'ONLINE',
      passengerId: passenger?.id ?? null,
      passengerName: passenger ? `${passenger.firstName} ${passenger.lastName}` : 'مسافر مهمان',
      passengerPhone: passenger?.phone ?? '09120000000',
      origin,
      destination,
      passengerCount,
      vehicleType,
      stationId,
    });
    pushToast('درخواست شما ثبت شد، در حال یافتن راننده...', 'success');
    navigate('/passenger/active-trip');
  }

  const stepIndex = { origin: 0, destination: 1, summary: 2 }[step];

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center gap-2">
        <button
          onClick={() => (step === 'origin' ? navigate(-1) : setStep(step === 'summary' ? 'destination' : 'origin'))}
          className="p-2 rounded-full hover:bg-gray-100"
          aria-label="بازگشت"
        >
          <ChevronRight size={18} />
        </button>
        <h1 className="font-bold text-brand-black dark:text-white">درخواست تاکسی آنلاین</h1>
      </div>

      <div className="flex items-center gap-2">
        {['مبدا', 'مقصد', 'خلاصه سفر'].map((label, i) => (
          <div key={label} className="flex-1 flex items-center gap-2">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                i <= stepIndex ? 'bg-brand-yellow text-brand-black' : 'bg-gray-200 text-gray-400'
              }`}
            >
              {i + 1}
            </div>
            <span className={`text-xs ${i <= stepIndex ? 'text-brand-black font-medium' : 'text-gray-400'}`}>{label}</span>
          </div>
        ))}
      </div>

      {(step === 'origin' || step === 'destination') && (
        <>
          <MockMap
            markers={stations.map((s) => ({ id: s.id, coordinates: s.coordinates, kind: 'station', label: s.name, station: s }))}
            onSelectCoordinate={pickFromMap}
            selectedCoordinate={pickCoord}
            height={220}
          />

          {step === 'origin' && (
            <Card interactive onClick={useMockCurrentLocation} className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-brand-green-light text-brand-green flex items-center justify-center">
                <Navigation size={18} />
              </span>
              <div className="flex-1">
                <p className="text-sm font-medium text-brand-black">موقعیت فعلی من</p>
                <p className="text-xs text-gray-400">استفاده از موقعیت شبیه‌سازی‌شده</p>
              </div>
            </Card>
          )}

          {passenger && passenger.savedPlaces.length > 0 && (
            <div>
              <p className="text-xs font-medium text-gray-400 mb-2">مکان‌های ذخیره‌شده</p>
              <div className="space-y-2">
                {passenger.savedPlaces.map((place) => (
                  <Card
                    key={place.id}
                    interactive
                    onClick={() => pickSaved(place.label, place.address, place.coordinates)}
                    className="flex items-center gap-3"
                  >
                    <span className="w-9 h-9 rounded-xl bg-brand-yellow-light text-brand-yellow-dark flex items-center justify-center">
                      <Bookmark size={16} />
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-brand-black">{place.label}</p>
                      <p className="text-xs text-gray-400">{place.address}</p>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-medium text-gray-400 mb-2">آدرس‌های نمونه</p>
            <div className="grid grid-cols-2 gap-2">
              {SAMPLE_ADDRESS_BOOK.slice(0, 6).map((addr) => (
                <button
                  key={addr.label}
                  onClick={() => pickSampleAddress(addr.label, addr.address)}
                  className="bg-white border border-gray-100 rounded-xl p-3 text-right flex items-center gap-2 shadow-sm"
                >
                  <MapPin size={14} className="text-gray-400 shrink-0" />
                  <span className="text-xs text-brand-black truncate">{addr.label}</span>
                </button>
              ))}
            </div>
          </div>

          {((step === 'origin' && origin) || (step === 'destination' && destination)) && (
            <Card className="bg-brand-green-light/50 border-brand-green/30">
              <p className="text-xs text-gray-500">انتخاب شده:</p>
              <p className="text-sm font-medium text-brand-black mt-0.5">
                {step === 'origin' ? origin?.label : destination?.label}
              </p>
            </Card>
          )}

          <Button fullWidth size="lg" onClick={goNext}>
            ادامه
            <ChevronLeft size={16} />
          </Button>
        </>
      )}

      {step === 'summary' && origin && destination && (
        <>
          <Card className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center pt-1">
                <span className="w-2.5 h-2.5 rounded-full bg-brand-green" />
                <span className="w-0.5 h-8 bg-gray-200 my-0.5" />
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              </div>
              <div className="flex-1 space-y-3">
                <div>
                  <p className="text-xs text-gray-400">مبدا</p>
                  <p className="text-sm font-medium text-brand-black">{origin.label}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">مقصد</p>
                  <p className="text-sm font-medium text-brand-black">{destination.label}</p>
                </div>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Card className="text-center">
              <p className="text-xs text-gray-400">فاصله</p>
              <p className="font-bold text-brand-black mt-1">{formatDistance(distanceKm)}</p>
            </Card>
            <Card className="text-center">
              <p className="text-xs text-gray-400">زمان تقریبی</p>
              <p className="font-bold text-brand-black mt-1">{formatMinutes(etaMinutes)}</p>
            </Card>
          </div>

          <Card>
            <p className="text-xs font-medium text-gray-400 mb-2">نوع خودرو</p>
            <div className="grid grid-cols-3 gap-2">
              {(['SEDAN', 'SUV', 'VAN'] as VehicleType[]).map((vt) => (
                <button
                  key={vt}
                  onClick={() => setVehicleType(vt)}
                  className={`rounded-xl border py-2.5 flex flex-col items-center gap-1 text-xs font-medium ${
                    vehicleType === vt ? 'border-brand-yellow bg-brand-yellow-light text-brand-yellow-dark' : 'border-gray-200 text-gray-400'
                  }`}
                >
                  <Car size={16} />
                  {vt === 'SEDAN' ? 'سواری' : vt === 'SUV' ? 'شاسی‌بلند' : 'ون'}
                </button>
              ))}
            </div>
          </Card>

          <Card className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-gray-400" />
              <span className="text-sm text-brand-black">تعداد مسافر</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setPassengerCount((c) => Math.max(1, c - 1))}
                className="w-7 h-7 rounded-full bg-gray-100 text-brand-black font-bold"
              >
                −
              </button>
              <span className="w-4 text-center font-bold">{passengerCount}</span>
              <button
                onClick={() => setPassengerCount((c) => Math.min(4, c + 1))}
                className="w-7 h-7 rounded-full bg-gray-100 text-brand-black font-bold"
              >
                +
              </button>
            </div>
          </Card>

          <Card className="bg-brand-black text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star size={16} className="text-brand-yellow" fill="#FFC107" />
              <span className="text-sm">هزینه تقریبی سفر</span>
            </div>
            <span className="font-bold text-brand-yellow">{formatCurrency(estimatedFare)}</span>
          </Card>

          <Button fullWidth size="lg" onClick={confirmRequest}>
            درخواست تاکسی
          </Button>
        </>
      )}
    </div>
  );
}
