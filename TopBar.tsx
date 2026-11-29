import { Plus } from 'lucide-react';
import type { AppView } from '../types';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onAddCustomer: () => void;
  isPro: boolean;
}

export function TopBar({ activeView, onNavigate, onAddCustomer, isPro }: TopBarProps) {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'ledger', label: 'Ledger' },
    { id: 'backup', label: 'Backup' },
    { id: 'pro', label: isPro ? 'Pro Active' : 'Go Pro' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#0F3D2E] text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('ledger')}
          className="text-lg sm:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 text-left focus-visible:outline-white"
        >
          HisaabClear
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav aria-label="Primary navigation" className="flex items-center gap-4 sm:gap-7">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-white ${
                  isActive
                    ? 'text-white'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[11px] h-0.5 bg-[#F59E0B] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onAddCustomer}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 sm:px-4 py-2 rounded-xl bg-white text-[#0F3D2E] text-xs sm:text-sm font-semibold hover:bg-[#ECF6F0] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-white"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Add Customer</span>
            <span className="sm:hidden">New</span>
          </button>
        </div>
      </div>
    </header>
  );
}
