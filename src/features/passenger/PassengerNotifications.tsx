import { NotificationsPage } from '@/components/common/NotificationsPage';
import { useCurrentPassenger } from '@/hooks/useSessionEntities';

export function PassengerNotifications() {
  const passenger = useCurrentPassenger();
  return <NotificationsPage audience="PASSENGER" audienceId={passenger?.id ?? null} />;
}
