import { InputHTMLAttributes } from 'react';
import { Search } from 'lucide-react';

export function SearchInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="relative">
      <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
      <input
        type="text"
        {...props}
        className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-transparent pr-9 pl-3 py-2.5 text-sm outline-none focus:border-brand-yellow focus:ring-2 focus:ring-brand-yellow/30 text-brand-black dark:text-white placeholder:text-gray-400"
      />
    </div>
  );
}
