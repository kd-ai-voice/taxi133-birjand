import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Phone, Plus, RefreshCw, X } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { TripStatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/States';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useAppStore } from '@/store/useAppStore';
import { requestService } from '@/services/requestService';
import { stationService } from '@/services/stationService';
import { driverService } from '@/services/driverService';
import { queueService } from '@/services/queueService';
import { mapService } from '@/services/mapService';
import { formatCurrency, formatDateTime } from '@/utils/format';
import type { VehicleType } from '@/types';

export function OperatorRequests() {
  const [params, setParams] = useSearchParams();
  const requests = useAppStore((s) => s.requests);
  const stations = useAppStore((s) => s.stations);
  const drivers = useAppStore((s) => s.drivers);
  const queue = useAppStore((s) => s.queue);
  const createRequest = useAppStore((s) => s.createRequest);
  const dispatchRequest = useAppStore((s) => s.dispatchRequest);
  const cancelRequest = useAppStore((s) => s.cancelRequest);
  const pushToast = useAppStore((s) => s.pushToast);

  const [modalOpen, setModalOpen] = useState(params.get('new') === 'phone');
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    origin: '',
    destination: '',
    passengerCount: '1',
    vehicleType: 'SEDAN' as VehicleType,
    stationId: stations[0]?.id ?? '',
  });

  const active = requestService.active(requests).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  function closeModal() {
    setModalOpen(false);
    if (params.get('new')) {
      params.delete('new');
      setParams(params, { replace: true });
    }
  }

  function submitPhoneRequest() {
    if (!form.name || !form.phone || !form.origin || !form.destination) {
      pushToast('لطفاً فیلدهای ضروری را تکمیل کنید', 'warning');
      return;
    }
    createRequest({
      channel: 'PHONE',
      passengerId: null,
      passengerName: form.name,
      passengerPhone: form.phone,
      origin: { label: form.origin, address: form.origin, coordinates: mapService.getMockUserLocation() },
      destination: { label: form.destination, address: form.destination, coordinates: mapService.getMockUserLocation() },
      passengerCount: Number(form.passengerCount) || 1,
      vehicleType: form.vehicleType,
      stationId: form.stationId,
    });
    pushToast('درخواست تلفنی ثبت شد', 'success');
    closeModal();
    setForm({ name: '', phone: '', origin: '', destination: '', passengerCount: '1', vehicleType: 'SEDAN', stationId: stations[0]?.id ?? '' });
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-brand-black dark:text-white">درخواست‌ها</h1>
        <Button size="sm" icon={<Plus size={15} />} onClick={() => setModalOpen(true)}>
          درخواست تلفنی
        </Button>
      </div>

      {active.length === 0 ? (
        <Card>
          <EmptyState title="درخواستی موجود نیست" description="درخواست‌های فعال اینجا نمایش داده می‌شوند." />
        </Card>
      ) : (
        <div className="space-y-2">
          {active.map((r) => {
            const station = stationService.findById(stations, r.stationId);
            const assignedDriver = driverService.findById(drivers, r.assignedDriverId);
            const nextDriver = queueService.getNextDriver(queue, drivers, r.stationId, r.rejectedDriverIds);
            return (
              <Card key={r.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${r.channel === 'PHONE' ? 'bg-brand-green-light text-brand-green-dark' : 'bg-blue-50 text-blue-500'}`}>
                      {r.channel === 'PHONE' ? 'تلفنی' : 'آنلاین'}
                    </span>
                    <p className="text-sm font-bold text-brand-black">{r.passengerName}</p>
                  </div>
                  <TripStatusBadge status={r.status} />
                </div>
                <p className="text-xs text-gray-500">
                  {r.origin.label} ← {r.destination.label}
                </p>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>{station?.name}</span>
                  <span>{formatDateTime(r.createdAt)}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">مبلغ تقریبی</span>
                  <span className="font-bold text-brand-black">{formatCurrency(r.estimatedFare)}</span>
                </div>
                {r.status === 'PENDING' && (
                  <div className="flex gap-2 pt-1">
                    <Button
                      size="sm"
                      fullWidth
                      icon={<RefreshCw size={14} />}
                      disabled={!nextDriver}
                      onClick={() => dispatchRequest(r.id)}
                    >
                      {nextDriver ? `اعزام به ${driverService.fullName(nextDriver)}` : 'راننده‌ای موجود نیست'}
                    </Button>
                    <Button size="sm" variant="danger" icon={<X size={14} />} onClick={() => setCancelTarget(r.id)}>
                      لغو
                    </Button>
                  </div>
                )}
                {assignedDriver && r.status !== 'PENDING' && (
                  <p className="text-xs text-gray-400 pt-1">راننده: {driverService.fullName(assignedDriver)}</p>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={closeModal} title="ثبت درخواست تلفنی">
        <div className="space-y-3">
          <Card className="flex items-center gap-3 bg-brand-green-light/50 border-brand-green/20">
            <span className="w-9 h-9 rounded-xl bg-brand-green text-white flex items-center justify-center">
              <Phone size={16} />
            </span>
            <p className="text-xs text-gray-600">اطلاعات مسافر تماس‌گیرنده را وارد کنید.</p>
          </Card>
          <Input label="نام مسافر *" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          <Input label="شماره تماس *" dir="ltr" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          <Input label="مبدا *" value={form.origin} onChange={(e) => setForm((f) => ({ ...f, origin: e.target.value }))} />
          <Input label="مقصد *" value={form.destination} onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="تعداد مسافر"
              type="number"
              min={1}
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
          <Button fullWidth onClick={submitPhoneRequest}>
            ثبت درخواست
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => cancelTarget && cancelRequest(cancelTarget, 'اپراتور درخواست را لغو کرد')}
        title="لغو درخواست"
        message="آیا از لغو این درخواست مطمئن هستید؟"
        confirmLabel="لغو درخواست"
      />
    </div>
  );
}
