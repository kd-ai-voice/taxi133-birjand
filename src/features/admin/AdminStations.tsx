import { useState } from 'react';
import { Plus, Pencil, Trash2, Building2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/ui/States';
import { useAppStore } from '@/store/useAppStore';
import { stationService } from '@/services/stationService';
import { queueService } from '@/services/queueService';
import { driverService } from '@/services/driverService';
import { toFaDigits } from '@/utils/format';
import type { Station } from '@/types';

interface StationFormState {
  id?: string;
  name: string;
  address: string;
  lat: string;
  lng: string;
  active: boolean;
}

const EMPTY_FORM: StationFormState = { name: '', address: '', lat: '32.8663', lng: '59.2211', active: true };

export function AdminStations() {
  const stations = useAppStore((s) => s.stations);
  const drivers = useAppStore((s) => s.drivers);
  const vehicles = useAppStore((s) => s.vehicles);
  const trips = useAppStore((s) => s.trips);
  const queue = useAppStore((s) => s.queue);
  const addStation = useAppStore((s) => s.addStation);
  const updateStation = useAppStore((s) => s.updateStation);
  const removeStation = useAppStore((s) => s.removeStation);
  const pushToast = useAppStore((s) => s.pushToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<StationFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Station | null>(null);

  function openCreate() {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }
  function openEdit(s: Station) {
    setForm({ id: s.id, name: s.name, address: s.address, lat: String(s.coordinates.lat), lng: String(s.coordinates.lng), active: s.active });
    setModalOpen(true);
  }

  function save() {
    if (!form.name || !form.address) {
      pushToast('لطفاً نام و آدرس را وارد کنید', 'warning');
      return;
    }
    const payload = {
      name: form.name,
      address: form.address,
      coordinates: { lat: Number(form.lat) || 32.8663, lng: Number(form.lng) || 59.2211 },
      active: form.active,
    };
    if (form.id) {
      updateStation(form.id, payload);
      pushToast('ایستگاه ویرایش شد', 'success');
    } else {
      addStation(payload);
      pushToast('ایستگاه جدید افزوده شد', 'success');
    }
    setModalOpen(false);
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-brand-black dark:text-white">مدیریت ایستگاه‌ها</h1>
        <Button size="sm" icon={<Plus size={15} />} onClick={openCreate}>
          افزودن ایستگاه
        </Button>
      </div>

      {stations.length === 0 ? (
        <Card>
          <EmptyState icon={<Building2 size={20} />} title="ایستگاهی ثبت نشده" />
        </Card>
      ) : (
        <div className="space-y-2">
          {stations.map((s) => {
            const driverCount = stationService.driverCount(drivers, s.id);
            const vehicleCount = stationService.vehicleCount(drivers, vehicles, s.id);
            const tripCount = stationService.tripCount(trips, s.id);
            const q = queueService.getQueue(queue, s.id);
            const first = q[0] ? driverService.findById(drivers, q[0].driverId) : undefined;
            return (
              <Card key={s.id}>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-sm text-brand-black">{s.name}</p>
                      <Badge color={s.active ? 'green' : 'gray'}>{s.active ? 'فعال' : 'غیرفعال'}</Badge>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{s.address}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(s)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100" aria-label="ویرایش">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => setDeleteTarget(s)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-50" aria-label="حذف">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                  <div className="bg-gray-50 rounded-lg py-2">
                    <p className="text-[10px] text-gray-400">رانندگان</p>
                    <p className="text-sm font-bold text-brand-black">{toFaDigits(driverCount)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg py-2">
                    <p className="text-[10px] text-gray-400">خودروها</p>
                    <p className="text-sm font-bold text-brand-black">{toFaDigits(vehicleCount)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg py-2">
                    <p className="text-[10px] text-gray-400">سفرها</p>
                    <p className="text-sm font-bold text-brand-black">{toFaDigits(tripCount)}</p>
                  </div>
                </div>
                {first && <p className="text-[11px] text-gray-400 mt-2">نفر اول صف: {driverService.fullName(first)}</p>}
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={form.id ? 'ویرایش ایستگاه' : 'افزودن ایستگاه'}>
        <div className="space-y-3">
          <Input label="نام ایستگاه *" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          <Input label="آدرس *" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="عرض جغرافیایی (Mock)" value={form.lat} onChange={(e) => setForm((f) => ({ ...f, lat: e.target.value }))} dir="ltr" />
            <Input label="طول جغرافیایی (Mock)" value={form.lng} onChange={(e) => setForm((f) => ({ ...f, lng: e.target.value }))} dir="ltr" />
          </div>
          <label className="flex items-center gap-2 text-sm text-brand-black">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} />
            ایستگاه فعال است
          </label>
          <Button fullWidth onClick={save}>
            ذخیره
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && removeStation(deleteTarget.id)}
        title="حذف ایستگاه"
        message={`آیا از حذف «${deleteTarget?.name}» مطمئن هستید؟`}
        confirmLabel="حذف"
      />
    </div>
  );
}
