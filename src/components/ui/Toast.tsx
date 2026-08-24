import type { ReactNode } from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import type { ToastVariant } from '@/types';

const ICONS: Record<ToastVariant, ReactNode> = {
  success: <CheckCircle2 size={18} className="text-brand-green" />,
  error: <XCircle size={18} className="text-red-500" />,
  info: <Info size={18} className="text-blue-500" />,
  warning: <AlertTriangle size={18} className="text-brand-yellow-dark" />,
};

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-3 inset-x-0 z-[100] flex flex-col items-center gap-2 px-4 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto w-full max-w-sm bg-white dark:bg-brand-black-soft border border-gray-100 dark:border-white/10 shadow-card-lg rounded-xl px-4 py-3 flex items-center gap-2.5 animate-slide-up"
        >
          {ICONS[t.variant]}
          <p className="flex-1 text-sm text-brand-black dark:text-white">{t.message}</p>
          <button onClick={() => dismissToast(t.id)} className="text-gray-400 hover:text-gray-600" aria-label="بستن پیام">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
