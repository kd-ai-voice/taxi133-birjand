import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';
import { mapService } from '@/services/mapService';
import type { VehicleType } from '@/types';

export function PhoneRequest() {
  const navigate = useNavigate();
  const stations = useAppStore((s) => s.stations);
  const createRequest = useAppStore((s) => s.createRequest);
  const pushToast = useAppStore((s) => s.pushToast);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    origin: '',
    destination: '',
    passengerCount: '1',
    notes: '',
    vehicleType: 'SEDAN' as VehicleType,
    stationId: stations[0]?.id ?? '',
  });

  function submit() {
    if (!form.name || !form.phone || !form.origin || !form.destination) {
      pushToast('لطفاً فیلدهای ضروری را تکمیل کنید', 'warning');
      return;
    }
    const originCoord = mapService.getMockUserLocation();
    const destCoord = mapService.getMockUserLocation();
    createRequest({
      channel: 'PHONE',
      passengerId: null,
      passengerName: form.name,
      passengerPhone: form.phone,
      origin: { label: form.origin, address: form.origin, coordinates: originCoord },
      destination: { label: form.destination, address: form.destination, coordinates: destCoord },
      passengerCount: Number(form.passengerCount) || 1,
      notes: form.notes || undefined,
      vehicleType: form.vehicleType,
      stationId: form.stationId,
    });
    pushToast('درخواست تلفنی با موفقیت ثبت شد', 'success');
    navigate(-1);
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-gray-100" aria-label="بازگشت">
          <ChevronRight size={18} />
        </button>
        <h1 className="font-bold text-brand-black dark:text-white">درخواست تاکسی تلفنی</h1>
      </div>

      <Card className="flex items-center gap-3 bg-brand-green-light/50 border-brand-green/20">
        <span className="w-10 h-10 rounded-xl bg-brand-green text-white flex items-center justify-center">
          <Phone size={18} />
        </span>
        <p className="text-xs text-gray-600">اطلاعات مسافری که تلفنی تماس گرفته را ثبت کنید.</p>
      </Card>

      <Card className="space-y-3">
        <Input label="نام مسافر *" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="مثلاً: زهرا کاظمی" />
        <Input
          label="شماره تماس *"
          value={form.phone}
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          placeholder="09xxxxxxxxx"
          dir="ltr"
        />
        <Input label="مبدا *" value={form.origin} onChange={(e) => setForm((f) => ({ ...f, origin: e.target.value }))} placeholder="آدرس مبدا" />
        <Input
          label="مقصد *"
          value={form.destination}
          onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value }))}
          placeholder="آدرس مقصد"
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="تعداد مسافر"
            type="number"
            min={1}
            max={6}
            value={form.passengerCount}
            onChange={(e) => setForm((f) => ({ ...f, passengerCount: e.target.value }))}
          />
          <Select
            label="نوع خودرو"
            value={form.vehicleType}
            onChange={(e) => setForm((f) => ({ ...f, vehicleType: e.target.value as VehicleType }))}
            options={[
              { value: 'SEDAN', label: 'سواری' },
              { value: 'SUV', label: 'شاسی‌بلند' },
              { value: 'VAN', label: 'ون' },
            ]}
          />
        </div>
        <Select
          label="ایستگاه اعزام"
          value={form.stationId}
          onChange={(e) => setForm((f) => ({ ...f, stationId: e.target.value }))}
          options={stations.map((s) => ({ value: s.id, label: s.name }))}
        />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">توضیحات</label>
          <textarea
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            rows={3}
            placeholder="توضیحات تکمیلی (اختیاری)"
            className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-yellow focus:ring-2 focus:ring-brand-yellow/30"
          />
        </div>
      </Card>

      <Button fullWidth size="lg" onClick={submit}>
        ثبت درخواست
      </Button>
    </div>
  );
}
