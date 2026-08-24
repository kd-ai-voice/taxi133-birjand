import { useMemo, useState } from 'react';
import { MockMap, type MapMarker } from '@/components/common/MockMap';
import { Card } from '@/components/ui/Card';
import { useAppStore } from '@/store/useAppStore';
import { toFaDigits } from '@/utils/format';

export function OperatorMap() {
  const stations = useAppStore((s) => s.stations);
  const drivers = useAppStore((s) => s.drivers);
  const [filterStation, setFilterStation] = useState<string | 'ALL'>('ALL');

  const markers: MapMarker[] = useMemo(() => {
    const stationMarkers: MapMarker[] = stations.map((s) => ({
      id: s.id,
      coordinates: s.coordinates,
      kind: 'station',
      label: s.name,
      station: s,
    }));
    const driverMarkers: MapMarker[] = drivers
      .filter((d) => d.stationId && (filterStation === 'ALL' || d.stationId === filterStation))
      .map((d) => {
        const station = stations.find((s) => s.id === d.stationId);
        const jitter = (seed: string, scale: number) => {
          let h = 0;
          for (const c of seed) h = (h * 31 + c.charCodeAt(0)) % 1000;
          return ((h / 1000) - 0.5) * scale;
        };
        const coordinates = station
          ? { lat: station.coordinates.lat + jitter(d.id, 0.01), lng: station.coordinates.lng + jitter(d.id + 'x', 0.01) }
          : { lat: 32.8663, lng: 59.2211 };
        return {
          id: d.id,
          coordinates,
          kind: 'driver' as const,
          label: `${d.firstName} ${d.lastName}`,
          driver: d,
          status: d.status === 'AVAILABLE' ? 'AVAILABLE' : d.status === 'BUSY' ? 'BUSY' : 'OTHER',
        };
      });
    return [...stationMarkers, ...driverMarkers];
  }, [stations, drivers, filterStation]);

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="font-bold text-brand-black dark:text-white">نقشه شهر</h1>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          onClick={() => setFilterStation('ALL')}
          className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${filterStation === 'ALL' ? 'bg-brand-black text-white' : 'bg-gray-100 text-gray-500'}`}
        >
          همه ایستگاه‌ها
        </button>
        {stations.map((s) => (
          <button
            key={s.id}
            onClick={() => setFilterStation(s.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${filterStation === s.id ? 'bg-brand-black text-white' : 'bg-gray-100 text-gray-500'}`}
          >
            {s.name}
          </button>
        ))}
      </div>

      <MockMap markers={markers} height={420} />

      <div className="grid grid-cols-3 gap-2">
        <Card className="text-center py-3">
          <p className="text-[11px] text-gray-400">ایستگاه‌ها</p>
          <p className="font-bold text-brand-black mt-1">{toFaDigits(stations.length)}</p>
        </Card>
        <Card className="text-center py-3">
          <p className="text-[11px] text-gray-400">آزاد</p>
          <p className="font-bold text-brand-green mt-1">{toFaDigits(drivers.filter((d) => d.status === 'AVAILABLE').length)}</p>
        </Card>
        <Card className="text-center py-3">
          <p className="text-[11px] text-gray-400">مشغول</p>
          <p className="font-bold text-brand-yellow-dark mt-1">{toFaDigits(drivers.filter((d) => d.status === 'BUSY').length)}</p>
        </Card>
      </div>
    </div>
  );
}
