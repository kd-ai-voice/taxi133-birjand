import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { DailyTripsChart } from '@/components/charts/DailyTripsChart';
import { DriverPerformanceChart } from '@/components/charts/DriverPerformanceChart';
import { StationPerformanceChart } from '@/components/charts/StationPerformanceChart';
import { Table, type TableColumn } from '@/components/ui/Table';
import { useAppStore } from '@/store/useAppStore';
import { reportService, type DriverReport, type StationReport } from '@/services/reportService';
import { CheckCircle2, XCircle, Clock, Route } from 'lucide-react';
import { toFaDigits } from '@/utils/format';

export function AdminReports() {
  const trips = useAppStore((s) => s.trips);
  const drivers = useAppStore((s) => s.drivers);
  const stations = useAppStore((s) => s.stations);

  const tripReport = reportService.tripReport(trips);
  const driverReport = reportService.driverReport(drivers);
  const stationReport = reportService.stationReport(stations, drivers, trips);
  const dailySeries = reportService.dailyTripSeries(trips);

  const driverColumns: TableColumn<DriverReport>[] = [
    { key: 'name', header: 'راننده', render: (d) => d.name },
    { key: 'total', header: 'کل سفر', render: (d) => toFaDigits(d.totalTrips) },
    { key: 'completed', header: 'موفق', render: (d) => toFaDigits(d.completedTrips) },
    { key: 'cancelled', header: 'لغوشده', render: (d) => toFaDigits(d.cancelledTrips) },
    { key: 'rating', header: 'امتیاز', render: (d) => toFaDigits(d.rating) },
  ];

  const stationColumns: TableColumn<StationReport>[] = [
    { key: 'name', header: 'ایستگاه', render: (s) => s.name },
    { key: 'drivers', header: 'تعداد راننده', render: (s) => toFaDigits(s.driverCount) },
    { key: 'trips', header: 'تعداد سفر', render: (s) => toFaDigits(s.tripCount) },
    { key: 'avg', header: 'میانگین سفر', render: (s) => toFaDigits(s.avgTripsPerDriver) },
  ];

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="font-bold text-brand-black dark:text-white">گزارش‌ها</h1>

      <div>
        <p className="text-sm font-bold text-brand-black mb-2">گزارش سفر</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard label="کل سفر" value={tripReport.total} icon={<Route size={18} />} />
          <StatCard label="تکمیل‌شده" value={tripReport.completed} icon={<CheckCircle2 size={18} />} tone="green" />
          <StatCard label="لغوشده" value={tripReport.cancelled} icon={<XCircle size={18} />} />
          <StatCard label="در انتظار" value={tripReport.pending} icon={<Clock size={18} />} tone="yellow" />
        </div>
        <div className="grid grid-cols-2 gap-3 mt-3">
          <StatCard label="سفرهای آنلاین" value={tripReport.online} icon={<Route size={18} />} />
          <StatCard label="سفرهای تلفنی" value={tripReport.phone} icon={<Route size={18} />} />
        </div>
      </div>

      <Card>
        <p className="text-sm font-bold text-brand-black mb-1">روند سفرهای هفتگی</p>
        <DailyTripsChart data={dailySeries} />
      </Card>

      <Card>
        <p className="text-sm font-bold text-brand-black mb-1">عملکرد رانندگان برتر</p>
        <DriverPerformanceChart data={driverReport} />
      </Card>

      <Card>
        <p className="text-sm font-bold text-brand-black mb-1">عملکرد ایستگاه‌ها</p>
        <StationPerformanceChart data={stationReport} />
      </Card>

      <div>
        <p className="text-sm font-bold text-brand-black mb-2">گزارش راننده</p>
        <Table columns={driverColumns} data={driverReport} rowKey={(d) => d.driverId} />
      </div>

      <div>
        <p className="text-sm font-bold text-brand-black mb-2">گزارش ایستگاه</p>
        <Table columns={stationColumns} data={stationReport} rowKey={(s) => s.stationId} />
      </div>
    </div>
  );
}
