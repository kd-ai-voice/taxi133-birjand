import { Outlet } from 'react-router-dom';
import { Home, CarFront, ListChecks, Bell, User, Map, Users, Car, Building2, Route, BarChart3, Settings } from 'lucide-react';
import { Header } from '@/components/navigation/Header';
import { BottomNavigation, type NavItem } from '@/components/navigation/BottomNavigation';
import { Sidebar } from '@/components/navigation/Sidebar';
import type { UserRole } from '@/types';

const NAV_CONFIG: Record<UserRole, { label: string; items: NavItem[] }> = {
  PASSENGER: {
    label: 'پنل مسافر',
    items: [
      { to: '/passenger', label: 'خانه', icon: Home, end: true },
      { to: '/passenger/request', label: 'درخواست سفر', icon: CarFront },
      { to: '/passenger/trips', label: 'سفرهای من', icon: ListChecks },
      { to: '/passenger/notifications', label: 'اعلان‌ها', icon: Bell },
      { to: '/passenger/profile', label: 'پروفایل', icon: User },
    ],
  },
  DRIVER: {
    label: 'پنل راننده',
    items: [
      { to: '/driver', label: 'خانه', icon: Home, end: true },
      { to: '/driver/queue', label: 'صف', icon: ListChecks },
      { to: '/driver/trip', label: 'سفر', icon: CarFront },
      { to: '/driver/history', label: 'تاریخچه', icon: Route },
      { to: '/driver/profile', label: 'پروفایل', icon: User },
    ],
  },
  OPERATOR: {
    label: 'پنل اپراتور',
    items: [
      { to: '/operator', label: 'داشبورد', icon: Home, end: true },
      { to: '/operator/requests', label: 'درخواست‌ها', icon: ListChecks },
      { to: '/operator/map', label: 'نقشه', icon: Map },
      { to: '/operator/drivers', label: 'رانندگان', icon: Users },
      { to: '/operator/trips', label: 'سفرها', icon: Route },
    ],
  },
  ADMIN: {
    label: 'پنل مدیریت',
    items: [
      { to: '/admin', label: 'داشبورد', icon: Home, end: true },
      { to: '/admin/drivers', label: 'رانندگان', icon: Users },
      { to: '/admin/vehicles', label: 'خودروها', icon: Car },
      { to: '/admin/stations', label: 'ایستگاه‌ها', icon: Building2 },
      { to: '/admin/trips', label: 'سفرها', icon: Route },
      { to: '/admin/reports', label: 'گزارش‌ها', icon: BarChart3 },
      { to: '/admin/settings', label: 'تنظیمات', icon: Settings },
    ],
  },
};

export function RoleLayout({ role, title, notificationsPath }: { role: UserRole; title: string; notificationsPath?: string }) {
  const config = NAV_CONFIG[role];
  return (
    <div className="min-h-screen flex md:flex-row-reverse bg-gray-50 dark:bg-[#121212]">
      <Sidebar items={config.items} roleLabel={config.label} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Header title={title} notificationsPath={notificationsPath} />
        <main className="flex-1 pb-20 md:pb-8 px-4 py-4 max-w-3xl w-full mx-auto md:max-w-5xl">
          <Outlet />
        </main>
        <BottomNavigation items={config.items} />
      </div>
    </div>
  );
}
