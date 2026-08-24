import { Bell, LogOut, Car } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { notificationService } from '@/services/notificationService';

interface HeaderProps {
  title: string;
  notificationsPath?: string;
}

export function Header({ title, notificationsPath }: HeaderProps) {
  const navigate = useNavigate();
  const session = useAppStore((s) => s.session);
  const notifications = useAppStore((s) => s.notifications);
  const logout = useAppStore((s) => s.logout);

  const audience = session.role ?? 'PASSENGER';
  const audienceId = session.role === 'DRIVER' ? session.driverId : session.role === 'PASSENGER' ? session.passengerId : undefined;
  const unread = notificationService.unreadCount(notifications, audience, audienceId);

  return (
    <header className="sticky top-0 z-30 bg-brand-black text-white safe-top">
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-brand-yellow flex items-center justify-center text-brand-black">
            <Car size={18} />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-bold">{title}</p>
            <p className="text-[10px] text-white/50">تاکسی ۱۳۳ بیرجند</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {notificationsPath && (
            <button
              onClick={() => navigate(notificationsPath)}
              className="relative p-2 rounded-full hover:bg-white/10"
              aria-label="اعلان‌ها"
            >
              <Bell size={19} />
              {unread > 0 && (
                <span className="absolute top-1 left-1 w-4 h-4 rounded-full bg-brand-yellow text-brand-black text-[10px] flex items-center justify-center font-bold">
                  {unread > 9 ? '۹+' : unread}
                </span>
              )}
            </button>
          )}
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="p-2 rounded-full hover:bg-white/10"
            aria-label="خروج"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
