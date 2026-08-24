import { Bell, BellRing } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';
import { useAppStore } from '@/store/useAppStore';
import { notificationService } from '@/services/notificationService';
import { formatDateTime } from '@/utils/format';
import type { NotificationAudience } from '@/types';

export function NotificationsPage({ audience, audienceId }: { audience: NotificationAudience; audienceId?: string | null }) {
  const notifications = useAppStore((s) => s.notifications);
  const markNotificationRead = useAppStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);

  const list = notificationService.forAudience(notifications, audience, audienceId);
  const unread = list.filter((n) => !n.read).length;

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-brand-black dark:text-white">اعلان‌ها</h1>
        {unread > 0 && (
          <Button variant="ghost" size="sm" onClick={() => markAllNotificationsRead(audience, audienceId)}>
            علامت‌گذاری همه به‌عنوان خوانده‌شده
          </Button>
        )}
      </div>

      {list.length === 0 ? (
        <Card>
          <EmptyState icon={<Bell size={22} />} title="اعلانی وجود ندارد" description="اعلان‌های جدید اینجا نمایش داده می‌شوند." />
        </Card>
      ) : (
        <div className="space-y-2">
          {list.map((n) => (
            <Card
              key={n.id}
              interactive
              onClick={() => markNotificationRead(n.id)}
              className={`flex items-start gap-3 ${!n.read ? 'border-brand-yellow/40 bg-brand-yellow-light/30' : ''}`}
            >
              <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${!n.read ? 'bg-brand-yellow text-brand-black' : 'bg-gray-100 text-gray-400'}`}>
                {!n.read ? <BellRing size={16} /> : <Bell size={16} />}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-brand-black">{n.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
                <p className="text-[11px] text-gray-300 mt-1">{formatDateTime(n.createdAt)}</p>
              </div>
              {!n.read && <span className="w-2 h-2 rounded-full bg-brand-yellow-dark mt-1.5 shrink-0" />}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
