import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { SearchInput } from '@/components/ui/SearchInput';
import { TripStatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/States';
import { useAppStore } from '@/store/useAppStore';
import { driverService } from '@/services/driverService';
import { stationService } from '@/services/stationService';
import { formatCurrency, formatDateTime } from '@/utils/format';
import type { TripStatus } from '@/types';

export function OperatorTrips() {
  const trips = useAppStore((s) => s.trips);
  const drivers = useAppStore((s) => s.drivers);
  const stations = useAppStore((s) => s.stations);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TripStatus | 'ALL'>('ALL');
  const [stationFilter, setStationFilter] = useState<string>('ALL');

  const filtered = useMemo(() => {
    return trips
      .filter((t) => statusFilter === 'ALL' || t.status === statusFilter)
      .filter((t) => stationFilter === 'ALL' || t.stationId === stationFilter)
      .filter((t) => !search || t.passengerName.includes(search) || t.origin.label.includes(search) || t.destination.label.includes(search))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [trips, statusFilter, stationFilter, search]);

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="font-bold text-brand-black dark:text-white">سفرها</h1>

      <div className="grid grid-cols-2 gap-2">
        <SearchInput placeholder="جستجو..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as TripStatus | 'ALL')}
          options={[
            { value: 'ALL', label: 'همه وضعیت‌ها' },
            { value: 'PENDING', label: 'در انتظار' },
            { value: 'TRIP_STARTED', label: 'در حال سفر' },
            { value: 'COMPLETED', label: 'تکمیل‌شده' },
            { value: 'CANCELLED', label: 'لغوشده' },
          ]}
        />
      </div>
      <Select
        value={stationFilter}
        onChange={(e) => setStationFilter(e.target.value)}
        options={[{ value: 'ALL', label: 'همه ایستگاه‌ها' }, ...stations.map((s) => ({ value: s.id, label: s.name }))]}
      />

      {filtered.length === 0 ? (
        <Card>
          <EmptyState title="سفری یافت نشد" />
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((t) => {
            const driver = driverService.findById(drivers, t.driverId);
            const station = stationService.findById(stations, t.stationId);
            return (
              <Card key={t.id}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono text-gray-300">#{t.id.slice(-6)}</span>
                  <TripStatusBadge status={t.status} />
                </div>
                <p className="text-sm font-medium text-brand-black">
                  {t.origin.label} ← {t.destination.label}
                </p>
                <div className="flex items-center justify-between mt-1.5 text-xs text-gray-400">
                  <span>{t.passengerName}</span>
                  <span>{driver ? driverService.fullName(driver) : '—'}</span>
                </div>
                <div className="flex items-center justify-between mt-1 text-xs text-gray-400">
                  <span>{station?.name}</span>
                  <span>{formatDateTime(t.createdAt)}</span>
                </div>
                <div className="flex items-center justify-between mt-1 text-xs">
                  <span className="text-gray-400">{t.channel === 'ONLINE' ? 'آنلاین' : 'تلفنی'}</span>
                  <span className="font-bold text-brand-black">{formatCurrency(t.fare)}</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
