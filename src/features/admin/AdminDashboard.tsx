import { Users, CarFront, Car, Route, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { DailyTripsChart } from '@/components/charts/DailyTripsChart';
import { StationPerformanceChart } from '@/components/charts/StationPerformanceChart';
import { useAppStore } from '@/store/useAppStore';
import { reportService } from '@/services/reportService';
import { requestService } from '@/services/requestService';

export function AdminDashboard() {
  const drivers = useAppStore((s) => s.drivers);
  const vehicles = useAppStore((s) => s.vehicles);
  const trips = useAppStore((s) => s.trips);
  const stations = useAppStore((s) => s.stations);
  const requests = useAppStore((s) => s.requests);

  const pending = requestService.pending(requests);
  const kpis = reportService.kpis(drivers, trips, pending.length);
  const dailySeries = reportService.dailyTripSeries(trips);
  const stationReport = reportService.stationReport(stations, drivers, trips);

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="font-bold text-brand-black dark:text-white">داشبورد مدیریت</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="کل رانندگان" value={kpis.totalDrivers} icon={<Users size={18} />} />
        <StatCard label="رانندگان فعال" value={kpis.activeDrivers} icon={<Users size={18} />} tone="yellow" />
        <StatCard label="رانندگان آزاد" value={kpis.availableDrivers} icon={<CarFront size={18} />} tone="green" />
        <StatCard label="رانندگان مشغول" value={kpis.busyDrivers} icon={<CarFront size={18} />} />
        <StatCard label="خودروهای فعال" value={vehicles.filter((v) => v.status === 'ACTIVE').length} icon={<Car size={18} />} />
        <StatCard label="سفرهای امروز" value={kpis.tripsToday} icon={<Route size={18} />} />
        <StatCard label="سفرهای تکمیل‌شده" value={kpis.completedTrips} icon={<CheckCircle2 size={18} />} tone="green" />
        <StatCard label="درخواست در انتظار" value={kpis.pendingRequests} icon={<Clock size={18} />} tone="yellow" />
      </div>

      <Card>
        <div className="flex items-center gap-2 mb-1">
          <TrendingUp size={16} className="text-brand-yellow-dark" />
          <p className="text-sm font-bold text-brand-black">سفرهای ۷ روز اخیر</p>
        </div>
        <DailyTripsChart data={dailySeries} />
      </Card>

      <Card>
        <p className="text-sm font-bold text-brand-black mb-1">عملکرد ایستگاه‌ها</p>
        <StationPerformanceChart data={stationReport} />
      </Card>
    </div>
  );
}
