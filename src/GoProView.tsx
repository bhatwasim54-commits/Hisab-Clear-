import { Check } from 'lucide-react';
import { FREE_CUSTOMER_LIMIT } from '../data/sampleData';

interface GoProViewProps {
  isPro: boolean;
  customerCount: number;
  onTogglePro: (nextPro: boolean) => void;
  onBackToLedger: () => void;
}

export function GoProView({
  isPro,
  customerCount,
  onTogglePro,
  onBackToLedger,
}: GoProViewProps) {
  const comparisonRows = [
    {
      feature: 'Ad-free workspace',
      free: 'Bottom AdMob banner shown',
      pro: '100% ad-free ledger & share view',
    },
    {
      feature: 'Customer capacity',
      free: `Up to ${FREE_CUSTOMER_LIMIT} active customers`,
      pro: 'Unlimited customers & transactions',
    },
    {
      feature: 'Statement export',
      free: 'JSON backup & 1-Tap text Hisaab',
      pro: 'CSV ledger statements & full summary export',
    },
    {
      feature: '1-Tap Hisaab reminder',
      free: 'English & Hinglish included',
      pro: 'English & Hinglish included',
    },
    {
      feature: 'Offline browser storage',
      free: 'Automatic local storage + JSON restore',
      pro: 'Automatic local storage + JSON restore',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="max-w-2xl">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F241D] text-balance">
          HisaabClear Pro for growing shops and service businesses
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#526B62]">
          Start free with core Udhaar/Jama tracking, or upgrade to remove banner ads, track unlimited customers, and export accounting-ready CSV statements.
        </p>
      </div>

      {/* Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Free Tier */}
        <section className="bg-white border border-[#DCE8E1] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-[#526B62]">For everyday shopkeepers</p>
            <h2 className="mt-1 text-xl font-bold text-[#0F241D]">Free Plan</h2>
            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="text-3xl font-bold tracking-tight tabular-nums text-[#0F241D]">
                ₹0
              </span>
              <span className="text-xs text-[#526B62]">forever</span>
            </div>
            <p className="mt-2 text-xs text-[#526B62] tabular-nums">
              Current usage: {customerCount} of {FREE_CUSTOMER_LIMIT} customers used
            </p>

            <ul className="mt-5 pt-5 border-t border-[#EAF2ED] space-y-2.5 text-sm text-[#0F241D]">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" aria-hidden="true" />
                <span>Up to {FREE_CUSTOMER_LIMIT} customers with full Udhaar &amp; Jama history</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" aria-hidden="true" />
                <span>Unlimited 1-Tap Hisaab reminders (English &amp; Hinglish)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" aria-hidden="true" />
                <span>Local browser auto-save with JSON export &amp; restore</span>
              </li>
            </ul>
          </div>

          <div className="mt-6 pt-4 border-t border-[#EAF2ED]">
            {isPro ? (
              <button
                type="button"
                onClick={() => onTogglePro(false)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DCE8E1] text-sm font-semibold text-[#526B62] hover:text-[#0F241D] hover:bg-[#F7FBF8] transition-colors"
              >
                Switch back to Free Plan
              </button>
            ) : (
              <button
                type="button"
                onClick={onBackToLedger}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DCE8E1] text-sm font-semibold text-[#0F3D2E] hover:bg-[#F7FBF8] transition-colors"
              >
                Current Plan · Return to Ledger
              </button>
            )}
          </div>
        </section>

        {/* Pro Tier */}
        <section className="bg-[#0F3D2E] text-white border border-[#0F3D2E] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-[#FCD34D]">For high-volume shops &amp; wholesalers</p>
            <h2 className="mt-1 text-xl font-bold text-white">HisaabClear Pro</h2>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight tabular-nums text-white">
                ₹149
              </span>
              <span className="text-xs text-white/75">/ month · or ₹999 / year</span>
            </div>
            <p className="mt-2 text-xs text-white/80">
              {isPro
                ? 'Pro preview is active — banner ads are hidden and CSV exports are unlocked.'
                : 'Try Pro instantly in this browser to experience an ad-free ledger and CSV exports.'}
            </p>

            <ul className="mt-5 pt-5 border-t border-white/15 space-y-2.5 text-sm text-white/95">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#4ADE80] mt-0.5 shrink-0" aria-hidden="true" />
                <span>Ad-free workspace with zero AdMob banners</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#4ADE80] mt-0.5 shrink-0" aria-hidden="true" />
                <span>Unlimited customers &amp; lifetime ledger history</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#4ADE80] mt-0.5 shrink-0" aria-hidden="true" />
                <span>One-click CSV statement export per customer or full store</span>
              </li>
            </ul>
          </div>

          <div className="mt-6 pt-4 border-t border-white/15">
            {isPro ? (
              <button
                type="button"
                onClick={onBackToLedger}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-white text-[#0F3D2E] hover:bg-[#ECF6F0] text-sm font-semibold transition-colors"
              >
                Pro Active · Open Ledger
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onTogglePro(true)}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#0F241D] text-sm font-bold transition-colors"
              >
                Activate Pro Preview
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Feature Comparison Table */}
      <section className="bg-white border border-[#DCE8E1] rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#DCE8E1]">
          <h2 className="text-base font-bold text-[#0F241D]">Free vs. Pro Comparison</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#DCE8E1] bg-[#F7FBF8] text-xs text-[#526B62]">
                <th className="py-3 px-5 font-semibold">Feature</th>
                <th className="py-3 px-5 font-semibold">Free</th>
                <th className="py-3 px-5 font-semibold text-[#0F3D2E]">Pro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAF2ED]">
              {comparisonRows.map((row) => (
                <tr key={row.feature}>
                  <td className="py-3.5 px-5 font-semibold text-[#0F241D] whitespace-nowrap">
                    {row.feature}
                  </td>
                  <td className="py-3.5 px-5 text-[#526B62]">{row.free}</td>
                  <td className="py-3.5 px-5 font-medium text-[#0F3D2E]">{row.pro}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
