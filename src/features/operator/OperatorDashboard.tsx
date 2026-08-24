import { useNavigate } from 'react-router-dom';
import { Users, CarFront, ListChecks, Clock, Phone } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Button } from '@/components/ui/Button';
import { TripStatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/States';
import { useAppStore } from '@/store/useAppStore';
import { requestService } from '@/services/requestService';
import { reportService } from '@/services/reportService';
import { formatDateTime } from '@/utils/format';

export function OperatorDashboard() {
  const navigate = useNavigate();
  const drivers = useAppStore((s) => s.drivers);
  const trips = useAppStore((s) => s.trips);
  const requests = useAppStore((s) => s.requests);

  const pending = requestService.pending(requests);
  const kpis = reportService.kpis(drivers, trips, pending.length);

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="font-bold text-brand-black dark:text-white">داشبورد اپراتور</h1>

      <div className="grid grid-cols-2 gap-3">
        <StatCard label="رانندگان فعال" value={kpis.activeDrivers} icon={<Users size={18} />} tone="yellow" />
        <StatCard label="رانندگان آزاد" value={kpis.availableDrivers} icon={<CarFront size={18} />} tone="green" />
        <StatCard label="سفرهای امروز" value={kpis.tripsToday} icon={<ListChecks size={18} />} />
        <StatCard label="درخواست‌های در انتظار" value={kpis.pendingRequests} icon={<Clock size={18} />} />
      </div>

      <Button fullWidth icon={<Phone size={16} />} onClick={() => navigate('/operator/requests?new=phone')}>
        ثبت درخواست تلفنی
      </Button>

      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-bold text-sm text-brand-black">درخواست‌های در انتظار</h2>
          <button onClick={() => navigate('/operator/requests')} className="text-xs text-brand-yellow-dark font-medium">
            مشاهده همه
          </button>
        </div>
        {pending.length === 0 ? (
          <Card>
            <EmptyState title="درخواستی در انتظار نیست" description="درخواست‌های جدید اینجا نمایش داده می‌شوند." />
          </Card>
        ) : (
          <div className="space-y-2">
            {pending.slice(0, 5).map((r) => (
              <Card key={r.id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-brand-black">{r.passengerName}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {r.origin.label} ← {r.destination.label}
                  </p>
                  <p className="text-[11px] text-gray-300 mt-0.5">{formatDateTime(r.createdAt)}</p>
                </div>
                <TripStatusBadge status={r.status} />
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
