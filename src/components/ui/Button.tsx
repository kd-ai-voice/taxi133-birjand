import { ButtonHTMLAttributes, ReactNode, forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: ReactNode;
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-brand-yellow text-brand-black hover:bg-brand-yellow-dark active:scale-[0.98] shadow-sm',
  secondary: 'bg-brand-black text-white hover:bg-brand-black-soft active:scale-[0.98]',
  outline: 'border border-gray-300 text-brand-black bg-white hover:bg-gray-50 dark:border-gray-600 dark:bg-transparent dark:text-white',
  ghost: 'text-brand-black hover:bg-gray-100 dark:text-white dark:hover:bg-white/10',
  danger: 'bg-red-500 text-white hover:bg-red-600 active:scale-[0.98]',
  success: 'bg-brand-green text-white hover:bg-brand-green-dark active:scale-[0.98]',
};

const sizeClasses: Record<Size, string> = {
  sm: 'text-sm px-3 py-1.5 gap-1.5 rounded-lg',
  md: 'text-sm px-4 py-2.5 gap-2 rounded-xl',
  lg: 'text-base px-5 py-3.5 gap-2 rounded-2xl',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, fullWidth, icon, className = '', children, disabled, ...rest }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={[
          'inline-flex items-center justify-center font-medium transition-all duration-150 select-none',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-1',
          variantClasses[variant],
          sizeClasses[size],
          fullWidth ? 'w-full' : '',
          className,
        ].join(' ')}
        {...rest}
      >
        {loading ? <Loader2 className="animate-spin" size={18} /> : icon}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';
