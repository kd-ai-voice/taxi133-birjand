import { ReactNode } from 'react';
import { Inbox, AlertOctagon, Loader2 } from 'lucide-react';

export function EmptyState({
  title,
  description,
  icon,
  action,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 gap-3">
      <div className="w-14 h-14 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center text-gray-400">
        {icon ?? <Inbox size={26} />}
      </div>
      <div>
        <p className="font-semibold text-brand-black dark:text-white">{title}</p>
        {description && <p className="text-sm text-gray-400 mt-1 max-w-xs">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function LoadingState({ label = 'در حال بارگذاری...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3 text-gray-400">
      <Loader2 size={28} className="animate-spin text-brand-yellow" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function ErrorState({ title = 'خطایی رخ داد', description }: { title?: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 gap-3">
      <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center text-red-500">
        <AlertOctagon size={26} />
      </div>
      <div>
        <p className="font-semibold text-brand-black dark:text-white">{title}</p>
        {description && <p className="text-sm text-gray-400 mt-1 max-w-xs">{description}</p>}
      </div>
    </div>
  );
}
