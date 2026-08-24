import { InputHTMLAttributes, ReactNode, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: ReactNode;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, hint, className = '', id, ...rest }, ref) => {
    const inputId = id ?? rest.name;
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && <span className="absolute inset-y-0 right-3 flex items-center text-gray-400">{icon}</span>}
          <input
            ref={ref}
            id={inputId}
            className={[
              'w-full rounded-xl border bg-white dark:bg-transparent px-3.5 py-2.5 text-sm text-brand-black dark:text-white',
              'placeholder:text-gray-400 outline-none transition-colors',
              'focus:border-brand-yellow focus:ring-2 focus:ring-brand-yellow/30',
              error ? 'border-red-400' : 'border-gray-200 dark:border-gray-600',
              icon ? 'pr-10' : '',
              className,
            ].join(' ')}
            {...rest}
          />
        </div>
        {hint && !error && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';
