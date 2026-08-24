import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { SearchInput } from '@/components/ui/SearchInput';
import { Table, type TableColumn } from '@/components/ui/Table';
import { TripStatusBadge } from '@/components/ui/Badge';
import { useAppStore } from '@/store/useAppStore';
import { driverService } from '@/services/driverService';
import { stationService } from '@/services/stationService';
import { formatCurrency, formatDateTime } from '@/utils/format';
import type { RequestChannel, Trip, TripStatus } from '@/types';

export function AdminTrips() {
  const trips = useAppStore((s) => s.trips);
  const drivers = useAppStore((s) => s.drivers);
  const stations = useAppStore((s) => s.stations);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TripStatus | 'ALL'>('ALL');
  const [stationFilter, setStationFilter] = useState('ALL');
  const [channelFilter, setChannelFilter] = useState<RequestChannel | 'ALL'>('ALL');

  const filtered = useMemo(() => {
    return trips
      .filter((t) => statusFilter === 'ALL' || t.status === statusFilter)
      .filter((t) => stationFilter === 'ALL' || t.stationId === stationFilter)
      .filter((t) => channelFilter === 'ALL' || t.channel === channelFilter)
      .filter((t) => !search || t.passengerName.includes(search) || t.id.includes(search))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [trips, statusFilter, stationFilter, channelFilter, search]);

  const columns: TableColumn<Trip>[] = [
    { key: 'id', header: 'کد سفر', render: (t) => <span className="font-mono text-xs">#{t.id.slice(-6)}</span> },
    { key: 'passenger', header: 'مسافر', render: (t) => t.passengerName },
    {
      key: 'driver',
      header: 'راننده',
      render: (t) => {
        const d = driverService.findById(drivers, t.driverId);
        return d ? driverService.fullName(d) : '—';
      },
    },
    { key: 'origin', header: 'مبدا', render: (t) => t.origin.label },
    { key: 'destination', header: 'مقصد', render: (t) => t.destination.label },
    { key: 'station', header: 'ایستگاه', render: (t) => stationService.findById(stations, t.stationId)?.name ?? '—' },
    { key: 'channel', header: 'نوع', render: (t) => (t.channel === 'ONLINE' ? 'آنلاین' : 'تلفنی') },
    { key: 'time', header: 'زمان', render: (t) => formatDateTime(t.createdAt) },
    { key: 'status', header: 'وضعیت', render: (t) => <TripStatusBadge status={t.status} /> },
    { key: 'fare', header: 'مبلغ', render: (t) => formatCurrency(t.fare) },
  ];

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="font-bold text-brand-black dark:text-white">سفرها</h1>

      <Card className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <SearchInput placeholder="جستجوی مسافر/کد..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as TripStatus | 'ALL')}
          options={[
            { value: 'ALL', label: 'همه وضعیت‌ها' },
            { value: 'PENDING', label: 'در انتظار' },
            { value: 'DRIVER_ON_THE_WAY', label: 'در مسیر' },
            { value: 'TRIP_STARTED', label: 'در حال سفر' },
            { value: 'COMPLETED', label: 'تکمیل‌شده' },
            { value: 'CANCELLED', label: 'لغوشده' },
          ]}
        />
        <Select
          value={stationFilter}
          onChange={(e) => setStationFilter(e.target.value)}
          options={[{ value: 'ALL', label: 'همه ایستگاه‌ها' }, ...stations.map((s) => ({ value: s.id, label: s.name }))]}
        />
        <Select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value as RequestChannel | 'ALL')}
          options={[
            { value: 'ALL', label: 'همه کانال‌ها' },
            { value: 'ONLINE', label: 'آنلاین' },
            { value: 'PHONE', label: 'تلفنی' },
          ]}
        />
      </Card>

      <Table columns={columns} data={filtered} rowKey={(t) => t.id} emptyLabel="سفری با این فیلتر یافت نشد" />
    </div>
  );
}
