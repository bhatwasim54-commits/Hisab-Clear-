import React from "react";

interface TopBarProps {
  shopName?: string;
  isPro?: boolean;
  activeView: "home" | "ledger" | "backup" | "gopro";
  onBack?: () => void;
  onOpenBackup: () => void;
  onOpenGoPro: () => void;
  onOpenAddCustomer: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  shopName = "HisaabClear",
  isPro = false,
  activeView,
  onBack,
  onOpenBackup,
  onOpenGoPro,
  onOpenAddCustomer,
}) => {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[var(--color-hairline)] bg-[var(--color-canvas)]/95 px-4 py-3 backdrop-blur">
      <div className="flex items-center gap-2.5 min-w-0">
        {activeView !== "home" && onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg border border-[var(--color-hairline)] px-2.5 py-1.5 text-sm font-medium text-[var(--color-ink)] hover:bg-black/5"
          >
            ← Back
          </button>
        ) : null}
        <div className="truncate">
          <div className="flex items-center gap-2">
            <span className="truncate text-lg font-bold tracking-tight text-[var(--color-forest)]">
              {shopName}
            </span>
            {isPro ? (
              <span className="rounded-full bg-[var(--color-forest)] px-2 py-0.5 text-[11px] font-semibold text-white">
                PRO
              </span>
            ) : null}
          </div>
          <p className="text-xs text-[var(--color-muted)]">Udhaar &amp; Jama Ledger</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {activeView === "home" ? (
          <button
            type="button"
            onClick={onOpenAddCustomer}
            className="rounded-lg bg-[var(--color-forest)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--color-forest-hover)]"
          >
            + Add
          </button>
        ) : null}
        <button
          type="button"
          onClick={onOpenBackup}
          className="rounded-lg border border-[var(--color-hairline)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-ink)] hover:bg-black/5"
        >
          Backup
        </button>
        {!isPro ? (
          <button
            type="button"
            onClick={onOpenGoPro}
            className="rounded-lg border border-[var(--color-pending)] bg-[var(--color-pending)]/15 px-2.5 py-1.5 text-xs font-semibold text-[var(--color-pending-text)]"
          >
            Go Pro
          </button>
        ) : null}
      </div>
    </header>
  );
};
