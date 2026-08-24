import { useState } from 'react';
import { History } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { TripStatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/States';
import { useAppStore } from '@/store/useAppStore';
import { useCurrentPassenger } from '@/hooks/useSessionEntities';
import { tripService } from '@/services/tripService';
import { formatCurrency, formatDateTime } from '@/utils/format';

const FILTERS = [
  { key: 'ALL', label: 'همه' },
  { key: 'COMPLETED', label: 'تکمیل‌شده' },
  { key: 'CANCELLED', label: 'لغوشده' },
] as const;

export function MyTrips() {
  const passenger = useCurrentPassenger();
  const trips = useAppStore((s) => s.trips);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['key']>('ALL');

  const allTrips = passenger ? tripService.historyForPassenger(trips, passenger.id) : [];
  const filtered = filter === 'ALL' ? allTrips : allTrips.filter((t) => t.status === filter);

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="font-bold text-brand-black dark:text-white">سفرهای من</h1>

      <div className="flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filter === f.key ? 'bg-brand-black text-white' : 'bg-gray-100 text-gray-500'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState icon={<History size={22} />} title="سفری یافت نشد" description="سفرهای شما با این فیلتر خالی است." />
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((t) => (
            <Card key={t.id}>
              <div className="flex items-center justify-between mb-2">
                <TripStatusBadge status={t.status} />
                <span className="text-xs text-gray-400">{formatDateTime(t.createdAt)}</span>
              </div>
              <p className="text-sm font-medium text-brand-black">
                {t.origin.label} ← {t.destination.label}
              </p>
              <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
                <span>{t.channel === 'ONLINE' ? 'آنلاین' : 'تلفنی'}</span>
                <span className="font-bold text-brand-black">{formatCurrency(t.fare)}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
