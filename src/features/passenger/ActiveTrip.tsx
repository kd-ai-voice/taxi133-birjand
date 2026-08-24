import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Search, Star, Phone, MapPin, X, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { TripStatusBadge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/ui/States';
import { useAppStore } from '@/store/useAppStore';
import { useCurrentPassenger } from '@/hooks/useSessionEntities';
import { driverService } from '@/services/driverService';
import { vehicleService } from '@/services/vehicleService';
import { tripService } from '@/services/tripService';
import { formatCurrency, formatDistance, formatMinutes } from '@/utils/format';
import type { TripStatus } from '@/types';

const STEPS: TripStatus[] = ['PENDING', 'DRIVER_FOUND', 'DRIVER_ON_THE_WAY', 'DRIVER_ARRIVED', 'TRIP_STARTED', 'COMPLETED'];

const STEP_LABELS: Record<string, string> = {
  PENDING: 'در انتظار راننده',
  DRIVER_FOUND: 'راننده پیدا شد',
  DRIVER_ON_THE_WAY: 'راننده در مسیر',
  DRIVER_ARRIVED: 'راننده رسید',
  TRIP_STARTED: 'سفر شروع شد',
};

export function ActiveTrip() {
  const navigate = useNavigate();
  const passenger = useCurrentPassenger();
  const requests = useAppStore((s) => s.requests);
  const trips = useAppStore((s) => s.trips);
  const drivers = useAppStore((s) => s.drivers);
  const vehicles = useAppStore((s) => s.vehicles);
  const cancelRequest = useAppStore((s) => s.cancelRequest);
  const cancelTrip = useAppStore((s) => s.cancelTrip);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const activeTrip = passenger ? tripService.activeForPassenger(trips, passenger.id) : undefined;
  const activeRequest = passenger
    ? requests.find((r) => r.passengerId === passenger.id && !['COMPLETED', 'CANCELLED'].includes(r.status))
    : undefined;

  if (!activeTrip && !activeRequest) {
    return (
      <div className="animate-fade-in">
        <EmptyState
          title="سفر جاری وجود ندارد"
          description="برای شروع یک سفر جدید درخواست تاکسی ثبت کنید."
          action={
            <Button onClick={() => navigate('/passenger/request')} className="mt-2">
              درخواست تاکسی
            </Button>
          }
        />
      </div>
    );
  }

  const current = (activeTrip ?? activeRequest)!;
  const status: TripStatus = current.status;
  const driver = driverService.findById(drivers, activeTrip?.driverId ?? activeRequest?.assignedDriverId);
  const vehicle = vehicleService.findById(vehicles, driver?.vehicleId);
  const fare = activeTrip?.fare ?? activeRequest?.estimatedFare ?? 0;
  const stepIdx = STEPS.indexOf(status);

  function handleCancel() {
    if (activeTrip) cancelTrip(activeTrip.id, 'مسافر سفر را لغو کرد');
    else if (activeRequest) cancelRequest(activeRequest.id, 'مسافر انصراف داد');
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-brand-black dark:text-white">وضعیت سفر</h1>
        <TripStatusBadge status={status} />
      </div>

      {status === 'PENDING' && (
        <Card className="flex flex-col items-center py-8 gap-3">
          <div className="relative w-16 h-16">
            <span className="absolute inset-0 rounded-full bg-brand-yellow/30 animate-ping" />
            <span className="relative w-16 h-16 rounded-full bg-brand-yellow flex items-center justify-center">
              <Search size={26} className="text-brand-black" />
            </span>
          </div>
          <p className="text-sm font-medium text-brand-black mt-2">در حال پیدا کردن نزدیک‌ترین راننده...</p>
          <p className="text-xs text-gray-400">لطفاً کمی صبر کنید</p>
        </Card>
      )}

      {driver && status !== 'PENDING' && (
        <Card className="flex items-center gap-3">
          <Avatar name={driverService.fullName(driver)} size={52} />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-brand-black truncate">{driverService.fullName(driver)}</p>
            <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
              <Star size={12} fill="#FFC107" className="text-brand-yellow" /> {driver.rating}
            </div>
            {vehicle && (
              <p className="text-xs text-gray-400 mt-0.5">
                {vehicle.model} · {vehicle.color} · {vehicle.plate}
              </p>
            )}
          </div>
          <a
            href={`tel:${driver.phone}`}
            className="w-10 h-10 rounded-full bg-brand-green-light text-brand-green flex items-center justify-center"
          >
            <Phone size={16} />
          </a>
        </Card>
      )}

      <Card>
        <div className="space-y-4">
          {STEPS.slice(0, 5).map((s, i) => (
            <div key={s} className="flex items-center gap-3">
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                  i <= stepIdx ? 'bg-brand-green text-white' : 'bg-gray-100 text-gray-300'
                }`}
              >
                {i <= stepIdx ? <CheckCircle2 size={14} /> : i + 1}
              </span>
              <span className={`text-sm ${i <= stepIdx ? 'text-brand-black font-medium' : 'text-gray-300'}`}>
                {STEP_LABELS[s]}
              </span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <MapPin size={14} className="text-brand-green" />
          <span className="text-brand-black">{current.origin.label}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <MapPin size={14} className="text-red-500" />
          <span className="text-brand-black">{current.destination.label}</span>
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-2">
        <Card className="text-center py-3">
          <p className="text-[11px] text-gray-400">فاصله</p>
          <p className="text-sm font-bold text-brand-black mt-0.5">{formatDistance(current.distanceKm)}</p>
        </Card>
        <Card className="text-center py-3">
          <p className="text-[11px] text-gray-400">زمان</p>
          <p className="text-sm font-bold text-brand-black mt-0.5">{formatMinutes(current.etaMinutes)}</p>
        </Card>
        <Card className="text-center py-3">
          <p className="text-[11px] text-gray-400">هزینه</p>
          <p className="text-sm font-bold text-brand-black mt-0.5">{formatCurrency(fare)}</p>
        </Card>
      </div>

      {status === 'COMPLETED' ? (
        <Button fullWidth onClick={() => navigate('/passenger')}>
          بازگشت به خانه
        </Button>
      ) : (
        <Button variant="danger" fullWidth icon={<X size={16} />} onClick={() => setConfirmCancel(true)}>
          لغو سفر
        </Button>
      )}

      <ConfirmDialog
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        onConfirm={handleCancel}
        title="لغو سفر"
        message="آیا از لغو این سفر مطمئن هستید؟"
        confirmLabel="لغو سفر"
      />
    </div>
  );
}
