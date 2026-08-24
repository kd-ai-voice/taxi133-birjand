import { useNavigate } from 'react-router-dom';
import { Phone, Star, MapPin, Trash2, LogOut } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';
import { useAppStore } from '@/store/useAppStore';
import { useCurrentPassenger } from '@/hooks/useSessionEntities';
import { passengerService } from '@/services/passengerService';

export function PassengerProfile() {
  const navigate = useNavigate();
  const passenger = useCurrentPassenger();
  const logout = useAppStore((s) => s.logout);

  if (!passenger) {
    return <EmptyState title="مسافری یافت نشد" description="لطفاً دوباره وارد شوید." />;
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="font-bold text-brand-black dark:text-white">پروفایل</h1>

      <Card className="flex items-center gap-4">
        <Avatar name={passengerService.fullName(passenger)} size={56} />
        <div>
          <p className="font-bold text-brand-black">{passengerService.fullName(passenger)}</p>
          <p className="text-xs text-gray-400 mt-0.5" dir="ltr">
            {passenger.phone}
          </p>
          <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
            <Star size={12} fill="#FFC107" className="text-brand-yellow" /> {passenger.rating}
          </div>
        </div>
      </Card>

      <Card className="flex items-center gap-3">
        <span className="w-9 h-9 rounded-xl bg-gray-100 text-gray-500 flex items-center justify-center">
          <Phone size={16} />
        </span>
        <div>
          <p className="text-xs text-gray-400">نقش</p>
          <p className="text-sm font-medium text-brand-black">مسافر</p>
        </div>
      </Card>

      <div>
        <p className="text-xs font-medium text-gray-400 mb-2">مکان‌های ذخیره‌شده</p>
        <div className="space-y-2">
          {passenger.savedPlaces.map((place) => (
            <Card key={place.id} className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-brand-yellow-light text-brand-yellow-dark flex items-center justify-center shrink-0">
                <MapPin size={16} />
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-brand-black">{place.label}</p>
                <p className="text-xs text-gray-400 truncate">{place.address}</p>
              </div>
              <button
                onClick={() => {
                  // Removing directly via store's underlying service for simplicity.
                  const passengers = useAppStore.getState().passengers;
                  const updated = passengers.map((p) =>
                    p.id === passenger.id ? { ...p, savedPlaces: p.savedPlaces.filter((pl) => pl.id !== place.id) } : p
                  );
                  useAppStore.setState({ passengers: updated });
                }}
                className="p-2 text-gray-300 hover:text-red-500"
                aria-label="حذف مکان"
              >
                <Trash2 size={15} />
              </button>
            </Card>
          ))}
          {passenger.savedPlaces.length === 0 && (
            <Card>
              <p className="text-xs text-gray-400 text-center py-4">مکان ذخیره‌شده‌ای ندارید.</p>
            </Card>
          )}
        </div>
      </div>

      <Button
        variant="outline"
        fullWidth
        icon={<LogOut size={16} />}
        onClick={() => {
          logout();
          navigate('/');
        }}
      >
        خروج و تغییر نقش
      </Button>
    </div>
  );
}
