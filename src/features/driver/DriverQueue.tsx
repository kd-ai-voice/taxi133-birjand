import { useNavigate } from 'react-router-dom';
import { ListOrdered, Check, X, MapPin, Users } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/States';
import { useAppStore } from '@/store/useAppStore';
import { useCurrentDriver } from '@/hooks/useSessionEntities';
import { driverService } from '@/services/driverService';
import { queueService } from '@/services/queueService';
import { formatCurrency, formatDistance, formatMinutes, toFaDigits } from '@/utils/format';

export function DriverQueue() {
  const navigate = useNavigate();
  const driver = useCurrentDriver();
  const drivers = useAppStore((s) => s.drivers);
  const queue = useAppStore((s) => s.queue);
  const requests = useAppStore((s) => s.requests);
  const driverAcceptRequest = useAppStore((s) => s.driverAcceptRequest);
  const driverRejectRequest = useAppStore((s) => s.driverRejectRequest);

  if (!driver) return null;

  const incomingRequest = requests.find(
    (r) => r.assignedDriverId === driver.id && r.status === 'DRIVER_FOUND'
  );

  const stationQueue = driver.stationId ? queueService.getQueue(queue, driver.stationId) : [];
  const orderedDrivers = stationQueue
    .map((q) => driverService.findById(drivers, q.driverId))
    .filter((d): d is NonNullable<typeof d> => !!d);

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="font-bold text-brand-black dark:text-white">صف ایستگاه</h1>

      {incomingRequest && (
        <Card className="border-brand-yellow bg-brand-yellow-light/50 space-y-3 animate-scale-in">
          <p className="text-sm font-bold text-brand-black">درخواست سفر جدید 🚕</p>
          <div className="flex items-center gap-2 text-sm text-brand-black">
            <MapPin size={14} className="text-brand-green shrink-0" /> {incomingRequest.origin.label}
          </div>
          <div className="flex items-center gap-2 text-sm text-brand-black">
            <MapPin size={14} className="text-red-500 shrink-0" /> {incomingRequest.destination.label}
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Users size={14} /> {toFaDigits(incomingRequest.passengerCount)} نفر
          </div>
          <div className="flex items-center justify-between text-xs text-gray-500 bg-white rounded-xl p-2.5">
            <span>{formatDistance(incomingRequest.distanceKm)}</span>
            <span>{formatMinutes(incomingRequest.etaMinutes)}</span>
            <span className="font-bold text-brand-black">{formatCurrency(incomingRequest.estimatedFare)}</span>
          </div>
          <div className="flex gap-2">
            <Button
              variant="danger"
              fullWidth
              icon={<X size={16} />}
              onClick={() => driverRejectRequest(incomingRequest.id, driver.id)}
            >
              رد سفر
            </Button>
            <Button
              variant="success"
              fullWidth
              icon={<Check size={16} />}
              onClick={() => {
                driverAcceptRequest(incomingRequest.id, driver.id);
                navigate('/driver/trip');
              }}
            >
              قبول سفر
            </Button>
          </div>
        </Card>
      )}

      <Card>
        <div className="flex items-center gap-2 mb-3">
          <ListOrdered size={16} className="text-brand-yellow-dark" />
          <p className="text-sm font-bold text-brand-black">ترتیب صف فعلی</p>
        </div>
        {orderedDrivers.length === 0 ? (
          <EmptyState title="صف خالی است" description="هیچ راننده‌ای در صف این ایستگاه نیست." />
        ) : (
          <div className="space-y-2">
            {orderedDrivers.map((d, i) => (
              <div
                key={d.id}
                className={`flex items-center gap-3 rounded-xl p-2.5 ${
                  d.id === driver.id ? 'bg-brand-yellow-light border border-brand-yellow/50' : 'bg-gray-50'
                }`}
              >
                <span className="w-6 h-6 rounded-full bg-white shadow-sm flex items-center justify-center text-xs font-bold text-brand-black shrink-0">
                  {toFaDigits(i + 1)}
                </span>
                <Avatar name={driverService.fullName(d)} size={32} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-brand-black truncate">
                    {driverService.fullName(d)} {d.id === driver.id && <span className="text-brand-yellow-dark">(شما)</span>}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
