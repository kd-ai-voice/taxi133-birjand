import { useNavigate } from 'react-router-dom';
import { CarFront, Phone, History, Bell, ChevronLeft } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { TripStatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/States';
import { useAppStore } from '@/store/useAppStore';
import { useCurrentPassenger } from '@/hooks/useSessionEntities';
import { tripService } from '@/services/tripService';
import { formatCurrency, formatDateTime } from '@/utils/format';

export function PassengerDashboard() {
  const navigate = useNavigate();
  const passenger = useCurrentPassenger();
  const trips = useAppStore((s) => s.trips);
  const requests = useAppStore((s) => s.requests);

  const activeTrip = passenger ? tripService.activeForPassenger(trips, passenger.id) : undefined;
  const activeRequest = passenger
    ? requests.find((r) => r.passengerId === passenger.id && !['COMPLETED', 'CANCELLED'].includes(r.status) && !activeTrip)
    : undefined;
  const recentTrips = passenger ? tripService.historyForPassenger(trips, passenger.id).slice(0, 3) : [];

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h1 className="text-lg font-bold text-brand-black dark:text-white">
          سلام{passenger ? ` ${passenger.firstName} عزیز` : ''} 👋
        </h1>
        <p className="text-sm text-gray-400">امروز کجا می‌خواهید بروید؟</p>
      </div>

      {(activeTrip || activeRequest) && (
        <Card
          interactive
          onClick={() => navigate('/passenger/active-trip')}
          className="border-brand-yellow/50 bg-brand-yellow-light/40"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-bold text-brand-black">سفر جاری شما</span>
            <TripStatusBadge status={(activeTrip ?? activeRequest)!.status} />
          </div>
          <p className="text-xs text-gray-500">
            {(activeTrip ?? activeRequest)!.origin.label} ← {(activeTrip ?? activeRequest)!.destination.label}
          </p>
          <div className="flex items-center justify-between mt-2 text-brand-yellow-dark text-xs font-medium">
            پیگیری وضعیت سفر
            <ChevronLeft size={14} />
          </div>
        </Card>
      )}

      <button
        onClick={() => navigate('/passenger/request')}
        className="w-full bg-brand-yellow rounded-2xl p-5 flex items-center gap-4 shadow-card active:scale-[0.98] transition-transform"
      >
        <span className="w-14 h-14 rounded-2xl bg-brand-black text-brand-yellow flex items-center justify-center shrink-0">
          <CarFront size={26} />
        </span>
        <span className="text-right flex-1">
          <span className="block font-extrabold text-brand-black text-base">درخواست تاکسی</span>
          <span className="block text-xs text-brand-black/60 mt-0.5">سریع، ساده و مطمئن</span>
        </span>
        <ChevronLeft size={18} className="text-brand-black/50" />
      </button>

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => navigate('/passenger/phone-request')}
          className="bg-white rounded-2xl p-4 shadow-card flex flex-col items-center gap-2 border border-gray-100"
        >
          <Phone size={20} className="text-brand-green" />
          <span className="text-xs font-medium text-brand-black">درخواست تلفنی</span>
        </button>
        <button
          onClick={() => navigate('/passenger/notifications')}
          className="bg-white rounded-2xl p-4 shadow-card flex flex-col items-center gap-2 border border-gray-100"
        >
          <Bell size={20} className="text-blue-500" />
          <span className="text-xs font-medium text-brand-black">اعلان‌ها</span>
        </button>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-bold text-sm text-brand-black dark:text-white">سفرهای اخیر</h2>
          <button onClick={() => navigate('/passenger/trips')} className="text-xs text-brand-yellow-dark font-medium flex items-center gap-1">
            مشاهده همه <ChevronLeft size={12} />
          </button>
        </div>
        {recentTrips.length === 0 ? (
          <Card>
            <EmptyState icon={<History size={22} />} title="هنوز سفری ثبت نشده" description="سفرهای شما اینجا نمایش داده می‌شود." />
          </Card>
        ) : (
          <div className="space-y-2">
            {recentTrips.map((t) => (
              <Card key={t.id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-brand-black">
                    {t.origin.label} ← {t.destination.label}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(t.createdAt)}</p>
                </div>
                <div className="text-left">
                  <TripStatusBadge status={t.status} />
                  <p className="text-xs text-gray-400 mt-1">{formatCurrency(t.fare)}</p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Button variant="outline" fullWidth onClick={() => navigate('/passenger/request')}>
        شروع یک سفر جدید
      </Button>
    </div>
  );
}
