interface AdBannerAndFooterProps {
  isPro: boolean;
  onGoPro: () => void;
}

export function AdBannerAndFooter({ isPro, onGoPro }: AdBannerAndFooterProps) {
  return (
    <footer className="max-w-7xl mx-auto w-full px-4 sm:px-6 pb-8 pt-4 space-y-4">
      {/* AdMob Banner Placeholder Area (Hidden in Pro mode) */}
      {!isPro ? (
        <aside
          aria-label="Sponsored banner area"
          className="bg-white border border-dashed border-[#BFD4C8] rounded-2xl px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2.5"
        >
          <div className="flex items-center gap-3 text-center sm:text-left">
            <span className="text-[11px] font-semibold text-[#526B62] whitespace-nowrap">
              Ad Slot
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[#BFD4C8]">
              |
            </span>
            <p className="text-xs text-[#526B62]">
              AdMob Banner Placeholder (320×50 mobile · 728×90 desktop) — Ready for publisher unit ID integration
            </p>
          </div>
          <button
            type="button"
            onClick={onGoPro}
            className="text-xs font-semibold text-[#0F3D2E] hover:underline whitespace-nowrap shrink-0 py-1"
          >
            Remove ads with Pro
          </button>
        </aside>
      ) : null}

      {/* Bookkeeping & Record Disclaimer */}
      <div className="border-t border-[#DCE8E1] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#526B62] leading-relaxed">
        <p className="max-w-3xl">
          <strong className="font-semibold text-[#0F241D]">Disclaimer:</strong> HisaabClear calculations, balances, and shared reminder messages are provided solely for personal bookkeeping and payment-reminder convenience. They do not constitute an official bank statement, tax filing, or audited accounting record.
        </p>
        <p className="whitespace-nowrap shrink-0 text-[#6D857C]">
          HisaabClear · Stored locally on your device
        </p>
      </div>
    </footer>
  );
}
