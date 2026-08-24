import type { AppNotification, NotificationAudience } from '@/types';
import { generateId } from '@/utils/id';

export const notificationService = {
  create(
    audience: NotificationAudience,
    title: string,
    message: string,
    audienceId?: string | null,
    icon?: string
  ): AppNotification {
    return {
      id: generateId('ntf'),
      audience,
      audienceId: audienceId ?? null,
      title,
      message,
      createdAt: new Date().toISOString(),
      read: false,
      icon,
    };
  },

  markRead(list: AppNotification[], id: string): AppNotification[] {
    return list.map((n) => (n.id === id ? { ...n, read: true } : n));
  },

  markAllRead(list: AppNotification[], audience: NotificationAudience, audienceId?: string | null): AppNotification[] {
    return list.map((n) =>
      n.audience === audience && (audienceId === undefined || n.audienceId === audienceId)
        ? { ...n, read: true }
        : n
    );
  },

  forAudience(
    list: AppNotification[],
    audience: NotificationAudience,
    audienceId?: string | null
  ): AppNotification[] {
    return list
      .filter((n) => n.audience === audience && (audienceId === undefined || n.audienceId === audienceId || !n.audienceId))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  unreadCount(list: AppNotification[], audience: NotificationAudience, audienceId?: string | null): number {
    return notificationService.forAudience(list, audience, audienceId).filter((n) => !n.read).length;
  },
};
