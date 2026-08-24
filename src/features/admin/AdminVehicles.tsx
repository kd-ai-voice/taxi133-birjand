import { useState } from 'react';
import { Plus, Pencil, Trash2, Car } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { SearchInput } from '@/components/ui/SearchInput';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/ui/States';
import { useAppStore } from '@/store/useAppStore';
import { driverService } from '@/services/driverService';
import type { Vehicle, VehicleStatus, VehicleType } from '@/types';

interface VehicleFormState {
  id?: string;
  model: string;
  plate: string;
  color: string;
  year: string;
  type: VehicleType;
  status: VehicleStatus;
}

const EMPTY_FORM: VehicleFormState = { model: '', plate: '', color: '', year: '1400', type: 'SEDAN', status: 'ACTIVE' };

const STATUS_LABEL: Record<VehicleStatus, string> = { ACTIVE: 'فعال', INACTIVE: 'غیرفعال', MAINTENANCE: 'تعمیر' };
const STATUS_COLOR: Record<VehicleStatus, 'green' | 'gray' | 'yellow'> = { ACTIVE: 'green', INACTIVE: 'gray', MAINTENANCE: 'yellow' };

export function AdminVehicles() {
  const vehicles = useAppStore((s) => s.vehicles);
  const drivers = useAppStore((s) => s.drivers);
  const addVehicle = useAppStore((s) => s.addVehicle);
  const updateVehicle = useAppStore((s) => s.updateVehicle);
  const removeVehicle = useAppStore((s) => s.removeVehicle);
  const pushToast = useAppStore((s) => s.pushToast);

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<VehicleFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Vehicle | null>(null);

  const filtered = vehicles.filter((v) => v.model.includes(search) || v.plate.includes(search) || v.code.includes(search));

  function openCreate() {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }
  function openEdit(v: Vehicle) {
    setForm({ id: v.id, model: v.model, plate: v.plate, color: v.color, year: String(v.year), type: v.type, status: v.status });
    setModalOpen(true);
  }

  function save() {
    if (!form.model || !form.plate) {
      pushToast('لطفاً مدل و پلاک را وارد کنید', 'warning');
      return;
    }
    const payload = { model: form.model, plate: form.plate, color: form.color, year: Number(form.year) || 1400, type: form.type, status: form.status };
    if (form.id) {
      updateVehicle(form.id, payload);
      pushToast('اطلاعات خودرو ویرایش شد', 'success');
    } else {
      addVehicle({ ...payload, driverId: null });
      pushToast('خودرو جدید افزوده شد', 'success');
    }
    setModalOpen(false);
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-brand-black dark:text-white">مدیریت خودروها</h1>
        <Button size="sm" icon={<Plus size={15} />} onClick={openCreate}>
          افزودن خودرو
        </Button>
      </div>

      <SearchInput placeholder="جستجوی مدل، پلاک یا کد..." value={search} onChange={(e) => setSearch(e.target.value)} />

      {filtered.length === 0 ? (
        <Card>
          <EmptyState icon={<Car size={20} />} title="خودرویی یافت نشد" />
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((v) => {
            const driver = driverService.findById(drivers, v.driverId);
            return (
              <Card key={v.id} className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500 shrink-0">
                  <Car size={20} />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-brand-black truncate">{v.model}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {v.code} · {v.plate} · {v.color}
                  </p>
                  <p className="text-[11px] text-gray-400">{driver ? driverService.fullName(driver) : 'بدون راننده'}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <Badge color={STATUS_COLOR[v.status]}>{STATUS_LABEL[v.status]}</Badge>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(v)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100" aria-label="ویرایش">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => setDeleteTarget(v)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-50" aria-label="حذف">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={form.id ? 'ویرایش خودرو' : 'افزودن خودرو'}>
        <div className="space-y-3">
          <Input label="مدل *" value={form.model} onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="پلاک *" value={form.plate} onChange={(e) => setForm((f) => ({ ...f, plate: e.target.value }))} />
            <Input label="رنگ" value={form.color} onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="سال ساخت" type="number" value={form.year} onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))} />
            <Select
              label="نوع خودرو"
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as VehicleType }))}
              options={[
                { value: 'SEDAN', label: 'سواری' },
                { value: 'SUV', label: 'شاسی‌بلند' },
                { value: 'VAN', label: 'ون' },
              ]}
            />
          </div>
          <Select
            label="وضعیت"
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as VehicleStatus }))}
            options={[
              { value: 'ACTIVE', label: 'فعال' },
              { value: 'INACTIVE', label: 'غیرفعال' },
              { value: 'MAINTENANCE', label: 'تعمیر' },
            ]}
          />
          <Button fullWidth onClick={save}>
            ذخیره
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && removeVehicle(deleteTarget.id)}
        title="حذف خودرو"
        message={`آیا از حذف خودروی «${deleteTarget?.model}» مطمئن هستید؟`}
        confirmLabel="حذف"
      />
    </div>
  );
}
