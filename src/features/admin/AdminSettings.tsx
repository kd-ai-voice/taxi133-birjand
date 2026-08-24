import { useState } from 'react';
import { Info, RotateCcw, Bell, Moon, Sun } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useAppStore } from '@/store/useAppStore';

export function AdminSettings() {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const resetAllData = useAppStore((s) => s.resetAllData);
  const pushToast = useAppStore((s) => s.pushToast);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [fareBase, setFareBase] = useState(String(settings.fare.baseFare));
  const [fareRate, setFareRate] = useState(String(settings.fare.perKmRate));

  function toggleTheme() {
    const theme = settings.theme === 'light' ? 'dark' : 'light';
    updateSettings({ theme });
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }

  function saveFare() {
    updateSettings({ fare: { ...settings.fare, baseFare: Number(fareBase) || 0, perKmRate: Number(fareRate) || 0 } });
    pushToast('تنظیمات نرخ کرایه ذخیره شد', 'success');
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="font-bold text-brand-black dark:text-white">تنظیمات</h1>

      <Card className="space-y-3">
        <p className="text-sm font-bold text-brand-black">اطلاعات برنامه</p>
        <Input label="نام اپلیکیشن" value={settings.appName} onChange={(e) => updateSettings({ appName: e.target.value })} />
        <Input label="نام انگلیسی" value={settings.appNameEn} dir="ltr" onChange={(e) => updateSettings({ appNameEn: e.target.value })} />
      </Card>

      <Card className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-gray-100 text-gray-500 flex items-center justify-center">
            <Bell size={16} />
          </span>
          <div>
            <p className="text-sm font-medium text-brand-black">اعلان‌ها</p>
            <p className="text-xs text-gray-400">فعال/غیرفعال کردن اعلان‌ها</p>
          </div>
        </div>
        <button
          onClick={() => updateSettings({ notificationsEnabled: !settings.notificationsEnabled })}
          className={`w-11 h-6 rounded-full relative transition-colors ${settings.notificationsEnabled ? 'bg-brand-green' : 'bg-gray-200'}`}
        >
          <span
            className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
              settings.notificationsEnabled ? 'right-0.5' : 'right-5'
            }`}
          />
        </button>
      </Card>

      <Card className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-gray-100 text-gray-500 flex items-center justify-center">
            {settings.theme === 'light' ? <Sun size={16} /> : <Moon size={16} />}
          </span>
          <div>
            <p className="text-sm font-medium text-brand-black">حالت نمایش</p>
            <p className="text-xs text-gray-400">{settings.theme === 'light' ? 'روشن' : 'تیره'}</p>
          </div>
        </div>
        <Button size="sm" variant="outline" onClick={toggleTheme}>
          تغییر
        </Button>
      </Card>

      <Card className="space-y-3">
        <p className="text-sm font-bold text-brand-black">نرخ کرایه (Price Service)</p>
        <div className="grid grid-cols-2 gap-3">
          <Input label="کرایه پایه (تومان)" type="number" value={fareBase} onChange={(e) => setFareBase(e.target.value)} />
          <Input label="نرخ هر کیلومتر (تومان)" type="number" value={fareRate} onChange={(e) => setFareRate(e.target.value)} />
        </div>
        <Button size="sm" onClick={saveFare}>
          ذخیره نرخ‌ها
        </Button>
      </Card>

      <Card className="flex items-center gap-3">
        <span className="w-9 h-9 rounded-xl bg-gray-100 text-gray-500 flex items-center justify-center">
          <Info size={16} />
        </span>
        <div>
          <p className="text-sm font-medium text-brand-black">اطلاعات سیستم</p>
          <p className="text-xs text-gray-400">نسخه برنامه: {settings.version} — حالت: Local / Offline</p>
        </div>
      </Card>

      <Card className="space-y-2">
        <p className="text-sm font-bold text-red-500">بازنشانی اطلاعات</p>
        <p className="text-xs text-gray-400">تمام داده‌های محلی (رانندگان، سفرها، درخواست‌ها و...) حذف و مجدداً از نو ساخته می‌شوند.</p>
        <Button variant="danger" size="sm" icon={<RotateCcw size={14} />} onClick={() => setResetConfirm(true)}>
          بازنشانی به حالت اولیه
        </Button>
      </Card>

      <ConfirmDialog
        open={resetConfirm}
        onClose={() => setResetConfirm(false)}
        onConfirm={() => {
          resetAllData();
          pushToast('اطلاعات با موفقیت بازنشانی شد', 'success');
        }}
        title="بازنشانی اطلاعات"
        message="این عملیات تمام داده‌های محلی را حذف می‌کند و قابل بازگشت نیست. آیا مطمئن هستید؟"
        confirmLabel="بازنشانی"
      />
    </div>
  );
}
