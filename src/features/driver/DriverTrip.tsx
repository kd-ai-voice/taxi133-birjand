import { useState } from 'react';
import { MapPin, Phone, Flag, PlayCircle, CheckCircle2, X } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { TripStatusBadge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/ui/States';
import { useAppStore } from '@/store/useAppStore';
import { useCurrentDriver } from '@/hooks/useSessionEntities';
import { tripService } from '@/services/tripService';
import { formatCurrency, formatDistance, formatMinutes } from '@/utils/format';

export function DriverTrip() {
  const driver = useCurrentDriver();
  const trips = useAppStore((s) => s.trips);
  const driverArrivedAtOrigin = useAppStore((s) => s.driverArrivedAtOrigin);
  const startTrip = useAppStore((s) => s.startTrip);
  const completeTrip = useAppStore((s) => s.completeTrip);
  const cancelTrip = useAppStore((s) => s.cancelTrip);
  const [confirmCancel, setConfirmCancel] = useState(false);

  if (!driver) return null;
  const trip = tripService.activeForDriver(trips, driver.id);

  if (!trip) {
    return (
      <div className="animate-fade-in">
        <EmptyState icon={<Flag size={22} />} title="سفر فعالی ندارید" description="سفر بعدی از طریق صف به شما ارسال می‌شود." />
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-brand-black dark:text-white">سفر جاری</h1>
        <TripStatusBadge status={trip.status} />
      </div>

      <Card className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-brand-black">{trip.passengerName}</p>
          <p className="text-xs text-gray-400 mt-0.5" dir="ltr">
            {trip.passengerPhone}
          </p>
        </div>
        <a href={`tel:${trip.passengerPhone}`} className="w-10 h-10 rounded-full bg-brand-green-light text-brand-green flex items-center justify-center">
          <Phone size={16} />
        </a>
      </Card>

      <Card className="space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <MapPin size={14} className="text-brand-green shrink-0" />
          <span className="text-brand-black">{trip.origin.label}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <MapPin size={14} className="text-red-500 shrink-0" />
          <span className="text-brand-black">{trip.destination.label}</span>
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-2">
        <Card className="text-center py-3">
          <p className="text-[11px] text-gray-400">فاصله</p>
          <p className="text-sm font-bold text-brand-black mt-0.5">{formatDistance(trip.distanceKm)}</p>
        </Card>
        <Card className="text-center py-3">
          <p className="text-[11px] text-gray-400">زمان</p>
          <p className="text-sm font-bold text-brand-black mt-0.5">{formatMinutes(trip.etaMinutes)}</p>
        </Card>
        <Card className="text-center py-3">
          <p className="text-[11px] text-gray-400">درآمد</p>
          <p className="text-sm font-bold text-brand-black mt-0.5">{formatCurrency(trip.fare)}</p>
        </Card>
      </div>

      <div className="space-y-2">
        {trip.status === 'DRIVER_ON_THE_WAY' && (
          <Button fullWidth size="lg" icon={<MapPin size={16} />} onClick={() => driverArrivedAtOrigin(trip.id)}>
            رسیدم
          </Button>
        )}
        {trip.status === 'DRIVER_ARRIVED' && (
          <Button fullWidth size="lg" variant="success" icon={<PlayCircle size={16} />} onClick={() => startTrip(trip.id)}>
            شروع سفر
          </Button>
        )}
        {trip.status === 'TRIP_STARTED' && (
          <Button fullWidth size="lg" variant="success" icon={<CheckCircle2 size={16} />} onClick={() => completeTrip(trip.id)}>
            پایان سفر
          </Button>
        )}
        <Button variant="danger" fullWidth icon={<X size={16} />} onClick={() => setConfirmCancel(true)}>
          لغو سفر
        </Button>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        onConfirm={() => cancelTrip(trip.id, 'راننده سفر را لغو کرد')}
        title="لغو سفر"
        message="آیا از لغو این سفر مطمئن هستید؟ این کار قابل بازگشت نیست."
        confirmLabel="لغو سفر"
      />
    </div>
  );
}
