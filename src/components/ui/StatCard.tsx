import { ReactNode } from 'react';
import { Card } from '@/components/ui/Card';
import { toFaDigits } from '@/utils/format';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  tone?: 'yellow' | 'green' | 'black' | 'gray';
  suffix?: string;
}

const toneClasses = {
  yellow: 'bg-brand-yellow-light text-brand-yellow-dark',
  green: 'bg-brand-green-light text-brand-green-dark',
  black: 'bg-gray-900 text-white',
  gray: 'bg-gray-100 text-gray-500',
};

export function StatCard({ label, value, icon, tone = 'gray', suffix }: StatCardProps) {
  return (
    <Card className="flex items-center gap-3">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${toneClasses[tone]}`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-gray-400 truncate">{label}</p>
        <p className="text-lg font-bold text-brand-black dark:text-white leading-tight">
          {typeof value === 'number' ? toFaDigits(value) : value}
          {suffix && <span className="text-xs font-normal text-gray-400 mr-1">{suffix}</span>}
        </p>
      </div>
    </Card>
  );
}
