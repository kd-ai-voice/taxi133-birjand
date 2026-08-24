import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Car } from 'lucide-react';

export function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => navigate('/select-role', { replace: true }), 1900);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-brand-black flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-brand-yellow/10 blur-3xl" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-brand-green/10 blur-3xl" />

      <div className="relative flex flex-col items-center gap-5 animate-scale-in">
        <div className="w-24 h-24 rounded-3xl bg-brand-yellow flex items-center justify-center shadow-card-lg animate-pulse-slow">
          <Car size={48} className="text-brand-black" strokeWidth={2.2} />
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-white tracking-tight">تاکسی ۱۳۳ بیرجند</h1>
          <p className="text-white/40 text-xs mt-1 tracking-widest">TAXI 133 BIRJAND</p>
        </div>
      </div>

      <div className="absolute bottom-14 flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-2 h-2 rounded-full bg-brand-yellow animate-pulse-slow"
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </div>
    </div>
  );
}
