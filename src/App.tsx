import { useEffect } from 'react';
import { HashRouter } from 'react-router-dom';
import { AppRoutes } from '@/routes/AppRoutes';
import { ToastContainer } from '@/components/ui/Toast';
import { LoadingState } from '@/components/ui/States';
import { useAppStore } from '@/store/useAppStore';

export default function App() {
  const hydrated = useAppStore((s) => s.hydrated);
  const hydrate = useAppStore((s) => s.hydrate);
  const theme = useAppStore((s) => s.settings.theme);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingState label="در حال آماده‌سازی تاکسی ۱۳۳ بیرجند..." />
      </div>
    );
  }

  return (
    <HashRouter>
      <ToastContainer />
      <AppRoutes />
    </HashRouter>
  );
}
