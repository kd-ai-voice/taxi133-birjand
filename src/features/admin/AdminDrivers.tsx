import { useState } from 'react';
import { Plus, Pencil, Trash2, Power } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Avatar } from '@/components/ui/Avatar';
import { DriverStatusBadge } from '@/components/ui/Badge';
import { SearchInput } from '@/components/ui/SearchInput';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/ui/States';
import { useAppStore } from '@/store/useAppStore';
import { driverService } from '@/services/driverService';
import { vehicleService } from '@/services/vehicleService';
import type { Driver } from '@/types';

interface DriverFormState {
  id?: string;
  firstName: string;
  lastName: string;
  phone: string;
  licenseNumber: string;
  stationId: string;
  vehicleId: string;
  active: boolean;
}

const EMPTY_FORM: DriverFormState = {
  firstName: '',
  lastName: '',
  phone: '',
  licenseNumber: '',
  stationId: '',
  vehicleId: '',
  active: true,
};

export function AdminDrivers() {
  const drivers = useAppStore((s) => s.drivers);
  const stations = useAppStore((s) => s.stations);
  const vehicles = useAppStore((s) => s.vehicles);
  const addDriver = useAppStore((s) => s.addDriver);
  const updateDriver = useAppStore((s) => s.updateDriver);
  const removeDriver = useAppStore((s) => s.removeDriver);
  const setDriverActive = useAppStore((s) => s.setDriverActive);
  const updateVehicle = useAppStore((s) => s.updateVehicle);
  const pushToast = useAppStore((s) => s.pushToast);

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<DriverFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Driver | null>(null);

  const filtered = drivers.filter((d) => driverService.fullName(d).includes(search) || d.code.includes(search) || d.phone.includes(search));
  const availableVehicles = vehicles.filter((v) => !v.driverId || v.driverId === form.id);

  function openCreate() {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(d: Driver) {
    setForm({
      id: d.id,
      firstName: d.firstName,
      lastName: d.lastName,
      phone: d.phone,
      licenseNumber: d.licenseNumber,
      stationId: d.stationId ?? '',
      vehicleId: d.vehicleId ?? '',
      active: d.active,
    });
    setModalOpen(true);
  }

  function save() {
    if (!form.firstName || !form.lastName || !form.phone) {
      pushToast('لطفاً فیلدهای ضروری را تکمیل کنید', 'warning');
      return;
    }
    if (form.id) {
      updateDriver(form.id, {
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone,
        licenseNumber: form.licenseNumber,
        stationId: form.stationId || null,
        vehicleId: form.vehicleId || null,
        active: form.active,
      });
      if (form.vehicleId) updateVehicle(form.vehicleId, { driverId: form.id });
      pushToast('اطلاعات راننده ویرایش شد', 'success');
    } else {
      addDriver({
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone,
        licenseNumber: form.licenseNumber,
        stationId: form.stationId || null,
        vehicleId: form.vehicleId || null,
        status: 'OFFLINE',
        active: form.active,
      });
      pushToast('راننده جدید افزوده شد', 'success');
    }
    setModalOpen(false);
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-brand-black dark:text-white">مدیریت رانندگان</h1>
        <Button size="sm" icon={<Plus size={15} />} onClick={openCreate}>
          افزودن راننده
        </Button>
      </div>

      <SearchInput placeholder="جستجوی نام، کد یا شماره تماس..." value={search} onChange={(e) => setSearch(e.target.value)} />

      {filtered.length === 0 ? (
        <Card>
          <EmptyState title="راننده‌ای یافت نشد" />
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((d) => {
            const vehicle = vehicleService.findById(vehicles, d.vehicleId);
            return (
              <Card key={d.id} className="flex items-center gap-3">
                <Avatar name={driverService.fullName(d)} size={44} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-brand-black truncate">{driverService.fullName(d)}</p>
                  <p className="text-xs text-gray-400 mt-0.5" dir="ltr">
                    {d.phone}
                  </p>
                  {vehicle && <p className="text-[11px] text-gray-400">{vehicle.model} · {vehicle.plate}</p>}
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <DriverStatusBadge status={d.status} />
                  <div className="flex gap-1">
                    <button
                      onClick={() => setDriverActive(d.id, !d.active)}
                      className={`p-1.5 rounded-lg ${d.active ? 'text-brand-green hover:bg-brand-green-light' : 'text-gray-300 hover:bg-gray-100'}`}
                      aria-label="فعال/غیرفعال"
                    >
                      <Power size={14} />
                    </button>
                    <button onClick={() => openEdit(d)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100" aria-label="ویرایش">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => setDeleteTarget(d)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-50" aria-label="حذف">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={form.id ? 'ویرایش راننده' : 'افزودن راننده'}>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input label="نام *" value={form.firstName} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))} />
            <Input label="نام خانوادگی *" value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))} />
          </div>
          <Input label="شماره تماس *" dir="ltr" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          <Input label="شماره گواهینامه" value={form.licenseNumber} onChange={(e) => setForm((f) => ({ ...f, licenseNumber: e.target.value }))} />
          <Select
            label="ایستگاه"
            value={form.stationId}
            onChange={(e) => setForm((f) => ({ ...f, stationId: e.target.value }))}
            options={[{ value: '', label: 'بدون ایستگاه' }, ...stations.map((s) => ({ value: s.id, label: s.name }))]}
          />
          <Select
            label="خودرو"
            value={form.vehicleId}
            onChange={(e) => setForm((f) => ({ ...f, vehicleId: e.target.value }))}
            options={[
              { value: '', label: 'بدون خودرو' },
              ...availableVehicles.map((v) => ({ value: v.id, label: `${v.model} - ${v.plate}` })),
            ]}
          />
          <label className="flex items-center gap-2 text-sm text-brand-black">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} />
            راننده فعال است
          </label>
          <Button fullWidth onClick={save}>
            ذخیره
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && removeDriver(deleteTarget.id)}
        title="حذف راننده"
        message={`آیا از حذف «${deleteTarget ? driverService.fullName(deleteTarget) : ''}» مطمئن هستید؟`}
        confirmLabel="حذف"
      />
    </div>
  );
}
