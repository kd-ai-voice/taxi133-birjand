import { useNavigate } from 'react-router-dom';
import { LogOut, Car, Star, Phone, CreditCard } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { DriverStatusBadge } from '@/components/ui/Badge';
import { useAppStore } from '@/store/useAppStore';
import { useCurrentDriver } from '@/hooks/useSessionEntities';
import { driverService } from '@/services/driverService';
import { vehicleService } from '@/services/vehicleService';
import { stationService } from '@/services/stationService';

export function DriverProfile() {
  const navigate = useNavigate();
  const driver = useCurrentDriver();
  const vehicles = useAppStore((s) => s.vehicles);
  const stations = useAppStore((s) => s.stations);
  const logout = useAppStore((s) => s.logout);

  if (!driver) return null;
  const vehicle = vehicleService.findById(vehicles, driver.vehicleId);
  const station = stationService.findById(stations, driver.stationId);

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="font-bold text-brand-black dark:text-white">پروفایل راننده</h1>

      <Card className="flex items-center gap-4">
        <Avatar name={driverService.fullName(driver)} size={56} />
        <div>
          <p className="font-bold text-brand-black">{driverService.fullName(driver)}</p>
          <p className="text-xs text-gray-400 mt-0.5" dir="ltr">
            {driver.phone}
          </p>
          <div className="mt-1.5">
            <DriverStatusBadge status={driver.status} />
          </div>
        </div>
      </Card>

      <Card className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-gray-100 text-gray-500 flex items-center justify-center">
            <CreditCard size={16} />
          </span>
          <div>
            <p className="text-xs text-gray-400">کد راننده / گواهینامه</p>
            <p className="text-sm font-medium text-brand-black">
              {driver.code} — {driver.licenseNumber}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-gray-100 text-gray-500 flex items-center justify-center">
            <Car size={16} />
          </span>
          <div>
            <p className="text-xs text-gray-400">خودرو</p>
            <p className="text-sm font-medium text-brand-black">
              {vehicle ? `${vehicle.model} · ${vehicle.color} · ${vehicle.plate}` : 'ثبت نشده'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-gray-100 text-gray-500 flex items-center justify-center">
            <Star size={16} />
          </span>
          <div>
            <p className="text-xs text-gray-400">ایستگاه / امتیاز</p>
            <p className="text-sm font-medium text-brand-black">
              {station?.name ?? 'نامشخص'} — {driver.rating}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-gray-100 text-gray-500 flex items-center justify-center">
            <Phone size={16} />
          </span>
          <div>
            <p className="text-xs text-gray-400">شماره تماس</p>
            <p className="text-sm font-medium text-brand-black" dir="ltr">
              {driver.phone}
            </p>
          </div>
        </div>
      </Card>

      <Button
        variant="outline"
        fullWidth
        icon={<LogOut size={16} />}
        onClick={() => {
          logout();
          navigate('/');
        }}
      >
        خروج و تغییر نقش
      </Button>
    </div>
  );
}
