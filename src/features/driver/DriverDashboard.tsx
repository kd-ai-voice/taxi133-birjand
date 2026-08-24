import { useNavigate } from 'react-router-dom';
import { Power, PlayCircle, ListOrdered, CarFront, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { DriverStatusBadge } from '@/components/ui/Badge';
import { StatCard } from '@/components/ui/StatCard';
import { useAppStore } from '@/store/useAppStore';
import { useCurrentDriver } from '@/hooks/useSessionEntities';
import { driverService } from '@/services/driverService';
import { vehicleService } from '@/services/vehicleService';
import { stationService } from '@/services/stationService';
import { queueService } from '@/services/queueService';
import { tripService } from '@/services/tripService';
import { formatCurrency, toFaDigits } from '@/utils/format';

export function DriverDashboard() {
  const navigate = useNavigate();
  const driver = useCurrentDriver();
  const vehicles = useAppStore((s) => s.vehicles);
  const stations = useAppStore((s) => s.stations);
  const queue = useAppStore((s) => s.queue);
  const trips = useAppStore((s) => s.trips);
  const driverEnterStation = useAppStore((s) => s.driverEnterStation);
  const driverExitStation = useAppStore((s) => s.driverExitStation);
  const driverGoAvailable = useAppStore((s) => s.driverGoAvailable);
  const driverGoOffline = useAppStore((s) => s.driverGoOffline);

  if (!driver) return null;

  const vehicle = vehicleService.findById(vehicles, driver.vehicleId);
  const station = stationService.findById(stations, driver.stationId);
  const position = driver.stationId ? queueService.getQueuePosition(queue, driver.stationId, driver.id) : null;
  const activeTrip = tripService.activeForDriver(trips, driver.id);
  const todayTrips = tripService.todayTrips(trips).filter((t) => t.driverId === driver.id);

  return (
    <div className="space-y-4 animate-fade-in">
      <Card className="flex items-center gap-4">
        <Avatar name={driverService.fullName(driver)} size={56} />
        <div className="flex-1 min-w-0">
          <p className="font-bold text-brand-black truncate">{driverService.fullName(driver)}</p>
          <p className="text-xs text-gray-400 mt-0.5">کد راننده: {driver.code}</p>
          <div className="mt-1.5">
            <DriverStatusBadge status={driver.status} />
          </div>
        </div>
      </Card>

      {activeTrip && (
        <Card
          interactive
          onClick={() => navigate('/driver/trip')}
          className="bg-brand-yellow-light/50 border-brand-yellow/40"
        >
          <p className="text-sm font-bold text-brand-black mb-1">شما یک سفر فعال دارید</p>
          <p className="text-xs text-gray-500">
            {activeTrip.origin.label} ← {activeTrip.destination.label}
          </p>
          <p className="text-xs text-brand-yellow-dark font-medium mt-2">مشاهده جزئیات سفر ←</p>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Card className="text-center">
          <p className="text-xs text-gray-400">خودرو</p>
          <p className="text-sm font-bold text-brand-black mt-1">{vehicle ? `${vehicle.model}` : 'ثبت نشده'}</p>
          {vehicle && <p className="text-[11px] text-gray-400 mt-0.5">{vehicle.plate}</p>}
        </Card>
        <Card className="text-center">
          <p className="text-xs text-gray-400">ایستگاه</p>
          <p className="text-sm font-bold text-brand-black mt-1">{station?.name ?? 'نامشخص'}</p>
        </Card>
      </div>

      {driver.status === 'AVAILABLE' && position && (
        <Card className="bg-brand-black text-white flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-brand-yellow text-brand-black flex items-center justify-center shrink-0">
            <ListOrdered size={18} />
          </span>
          <p className="text-sm">
            شما نفر <span className="font-extrabold text-brand-yellow mx-1">{toFaDigits(position)}</span> صف هستید.
          </p>
        </Card>
      )}

      <div className="grid grid-cols-3 gap-2">
        <StatCard label="سفر امروز" value={todayTrips.length} icon={<CarFront size={18} />} tone="yellow" />
        <StatCard label="موفق" value={todayTrips.filter((t) => t.status === 'COMPLETED').length} icon={<TrendingUp size={18} />} tone="green" />
        <StatCard label="درآمد امروز" value={formatCurrency(driver.earningsToday).replace(' تومان', '')} icon={<TrendingUp size={18} />} suffix="ت" />
      </div>

      <Card className="space-y-3">
        <p className="text-sm font-bold text-brand-black">عملیات ایستگاه</p>
        {!driver.stationId || driver.status === 'OFFLINE' || driver.status === 'INACTIVE' ? (
          <Button
            fullWidth
            icon={<Power size={16} />}
            disabled={driver.status === 'INACTIVE'}
            onClick={() => driverEnterStation(driver.id, station?.id ?? stations[0]?.id)}
          >
            ورود به ایستگاه
          </Button>
        ) : (
          <>
            {driver.status === 'ONLINE' && (
              <Button fullWidth variant="success" icon={<PlayCircle size={16} />} onClick={() => driverGoAvailable(driver.id)}>
                آماده دریافت سفر
              </Button>
            )}
            {driver.status === 'AVAILABLE' && (
              <Button fullWidth variant="outline" onClick={() => driverGoOffline(driver.id)}>
                خروج موقت از صف
              </Button>
            )}
            <Button fullWidth variant="outline" onClick={() => driverExitStation(driver.id)}>
              خروج از ایستگاه
            </Button>
          </>
        )}
      </Card>
    </div>
  );
}
