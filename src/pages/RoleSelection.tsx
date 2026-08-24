import { useNavigate } from 'react-router-dom';
import { UserRound, CarFront, Headset, ShieldCheck, Car, ChevronLeft } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import type { UserRole } from '@/types';

const ROLES: { role: UserRole; title: string; desc: string; icon: typeof UserRound; path: string }[] = [
  { role: 'PASSENGER', title: 'مسافر', desc: 'درخواست تاکسی و پیگیری سفر', icon: UserRound, path: '/passenger' },
  { role: 'DRIVER', title: 'راننده', desc: 'ورود به پنل راننده', icon: CarFront, path: '/driver' },
  { role: 'OPERATOR', title: 'اپراتور', desc: 'مدیریت سفرها و درخواست‌ها', icon: Headset, path: '/operator' },
  { role: 'ADMIN', title: 'مدیر', desc: 'مدیریت کامل سیستم', icon: ShieldCheck, path: '/admin' },
];

export function RoleSelection() {
  const navigate = useNavigate();
  const selectRole = useAppStore((s) => s.selectRole);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-brand-black text-white px-6 pt-10 pb-14 rounded-b-[2rem]">
        <div className="flex items-center gap-2">
          <span className="w-9 h-9 rounded-lg bg-brand-yellow flex items-center justify-center text-brand-black">
            <Car size={20} />
          </span>
          <span className="font-bold">تاکسی ۱۳۳ بیرجند</span>
        </div>
        <h1 className="text-xl font-bold mt-6">به عنوان کدام نقش وارد شوید؟</h1>
        <p className="text-white/50 text-sm mt-1">یکی از نقش‌های زیر را برای ورود انتخاب کنید</p>
      </div>

      <div className="flex-1 px-5 -mt-8 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
          {ROLES.map(({ role, title, desc, icon: Icon, path }) => (
            <button
              key={role}
              onClick={() => {
                selectRole(role);
                navigate(path);
              }}
              className="bg-white rounded-2xl shadow-card p-5 text-right flex items-center gap-4 hover:shadow-card-lg active:scale-[0.98] transition-all border border-gray-100"
            >
              <span className="w-12 h-12 rounded-2xl bg-brand-yellow-light text-brand-yellow-dark flex items-center justify-center shrink-0">
                <Icon size={24} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-bold text-brand-black">{title}</span>
                <span className="block text-xs text-gray-400 mt-0.5">{desc}</span>
              </span>
              <ChevronLeft size={18} className="text-gray-300" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
