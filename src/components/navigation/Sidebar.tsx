import { NavLink } from 'react-router-dom';
import { Car } from 'lucide-react';
import type { NavItem } from '@/components/navigation/BottomNavigation';

export function Sidebar({ items, roleLabel }: { items: NavItem[]; roleLabel: string }) {
  return (
    <aside className="hidden md:flex md:flex-col w-64 shrink-0 bg-brand-black text-white h-screen sticky top-0">
      <div className="flex items-center gap-2 px-5 h-16 border-b border-white/10">
        <span className="w-9 h-9 rounded-lg bg-brand-yellow flex items-center justify-center text-brand-black">
          <Car size={20} />
        </span>
        <div className="leading-tight">
          <p className="font-bold text-sm">تاکسی ۱۳۳ بیرجند</p>
          <p className="text-[11px] text-white/50">{roleLabel}</p>
        </div>
      </div>
      <nav className="flex-1 py-4 px-3 flex flex-col gap-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
                isActive ? 'bg-brand-yellow text-brand-black' : 'text-white/70 hover:bg-white/10 hover:text-white',
              ].join(' ')
            }
          >
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="px-5 py-4 text-[11px] text-white/30 border-t border-white/10">نسخه ۱.۰.۰</div>
    </aside>
  );
}
