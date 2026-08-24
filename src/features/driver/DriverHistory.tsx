import { Route, Star, TrendingUp, XCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { TripStatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/States';
import { useAppStore } from '@/store/useAppStore';
import { useCurrentDriver } from '@/hooks/useSessionEntities';
import { tripService } from '@/services/tripService';
import { formatCurrency, formatDateTime } from '@/utils/format';

export function DriverHistory() {
  const driver = useCurrentDriver();
  const trips = useAppStore((s) => s.trips);

  if (!driver) return null;

  const history = tripService.historyForDriver(trips, driver.id);
  const todayTrips = tripService.todayTrips(trips).filter((t) => t.driverId === driver.id);

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="font-bold text-brand-black dark:text-white">تاریخچه راننده</h1>

      <div className="grid grid-cols-2 gap-3">
        <StatCard label="سفرهای امروز" value={todayTrips.length} icon={<Route size={18} />} tone="yellow" />
        <StatCard label="تعداد کل سفر" value={driver.totalTrips} icon={<TrendingUp size={18} />} />
        <StatCard label="سفرهای موفق" value={driver.completedTrips} icon={<TrendingUp size={18} />} tone="green" />
        <StatCard label="سفرهای لغوشده" value={driver.cancelledTrips} icon={<XCircle size={18} />} />
      </div>

      <Card className="flex items-center justify-between bg-brand-black text-white">
        <div className="flex items-center gap-2">
          <Star size={16} className="text-brand-yellow" fill="#FFC107" />
          <span className="text-sm">امتیاز شما</span>
        </div>
        <span className="font-bold text-brand-yellow">{driver.rating}</span>
      </Card>

      <Card className="flex items-center justify-between">
        <span className="text-sm text-gray-500">درآمد فرضی کل</span>
        <span className="font-bold text-brand-black">{formatCurrency(driver.earningsTotal)}</span>
      </Card>

      <div>
        <p className="text-xs font-medium text-gray-400 mb-2">لیست سفرها</p>
        {history.length === 0 ? (
          <Card>
            <EmptyState title="سفری ثبت نشده" description="سفرهای شما اینجا نمایش داده می‌شود." />
          </Card>
        ) : (
          <div className="space-y-2">
            {history.map((t) => (
              <Card key={t.id}>
                <div className="flex items-center justify-between mb-1.5">
                  <TripStatusBadge status={t.status} />
                  <span className="text-xs text-gray-400">{formatDateTime(t.createdAt)}</span>
                </div>
                <p className="text-sm font-medium text-brand-black">
                  {t.origin.label} ← {t.destination.label}
                </p>
                <div className="flex items-center justify-between mt-1.5 text-xs text-gray-400">
                  <span>{t.passengerName}</span>
                  <span className="font-bold text-brand-black">{formatCurrency(t.fare)}</span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
