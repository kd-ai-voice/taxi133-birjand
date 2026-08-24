import { useState } from 'react';
import { Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { DriverStatusBadge } from '@/components/ui/Badge';
import { SearchInput } from '@/components/ui/SearchInput';
import { EmptyState } from '@/components/ui/States';
import { useAppStore } from '@/store/useAppStore';
import { driverService } from '@/services/driverService';
import { stationService } from '@/services/stationService';
import { queueService } from '@/services/queueService';
import { toFaDigits } from '@/utils/format';

export function OperatorDrivers() {
  const drivers = useAppStore((s) => s.drivers);
  const stations = useAppStore((s) => s.stations);
  const queue = useAppStore((s) => s.queue);
  const [search, setSearch] = useState('');

  const filtered = drivers.filter((d) => driverService.fullName(d).includes(search) || d.code.includes(search));

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="font-bold text-brand-black dark:text-white">رانندگان</h1>
      <SearchInput placeholder="جستجوی نام یا کد راننده..." value={search} onChange={(e) => setSearch(e.target.value)} />

      {filtered.length === 0 ? (
        <Card>
          <EmptyState icon={<Search size={20} />} title="راننده‌ای یافت نشد" />
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((d) => {
            const station = stationService.findById(stations, d.stationId);
            const position = d.stationId ? queueService.getQueuePosition(queue, d.stationId, d.id) : null;
            return (
              <Card key={d.id} className="flex items-center gap-3">
                <Avatar name={driverService.fullName(d)} size={44} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-brand-black truncate">{driverService.fullName(d)}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {d.code} · {station?.name ?? 'بدون ایستگاه'}
                    {position ? ` · نفر ${toFaDigits(position)} صف` : ''}
                  </p>
                </div>
                <DriverStatusBadge status={d.status} />
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
