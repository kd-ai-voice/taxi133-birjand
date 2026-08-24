import { HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
  interactive?: boolean;
}

export function Card({ padded = true, interactive, className = '', children, ...rest }: CardProps) {
  return (
    <div
      className={[
        'card-surface bg-white border border-gray-100 rounded-2xl shadow-card',
        padded ? 'p-4' : '',
        interactive ? 'active:scale-[0.99] transition-transform cursor-pointer' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
}
