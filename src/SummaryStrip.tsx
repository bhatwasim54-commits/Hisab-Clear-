import type { DashboardSummary } from '../types';
import { formatINR } from '../utils/formatters';

interface SummaryStripProps {
  summary: DashboardSummary;
}

export function SummaryStrip({ summary }: SummaryStripProps) {
  return (
    <section
      aria-label="Business summary"
      className="bg-white border border-[#DCE8E1] rounded-2xl overflow-hidden"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#DCE8E1]">
        {/* Total Pending to Receive */}
        <div className="p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-[#526B62]">
              Total Pending to Receive
            </span>
            <span className="text-xs font-semibold text-[#B45309]">
              Udhaar Due
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-3">
            <p className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[#B45309]">
              {formatINR(summary.totalPendingToReceive)}
            </p>
            <span className="text-xs text-[#526B62] tabular-nums whitespace-nowrap">
              {summary.pendingCustomersCount}{' '}
              {summary.pendingCustomersCount === 1 ? 'customer' : 'customers'}
            </span>
          </div>
        </div>

        {/* Total Received Today */}
        <div className="p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-[#526B62]">
              Total Received Today
            </span>
            <span className="text-xs font-semibold text-[#16A34A]">
              Jama Today
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-3">
            <p className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[#16A34A]">
              {formatINR(summary.totalReceivedToday)}
            </p>
            <span className="text-xs text-[#526B62] tabular-nums whitespace-nowrap">
              {summary.todayPaymentsCount}{' '}
              {summary.todayPaymentsCount === 1 ? 'payment' : 'payments'}
            </span>
          </div>
        </div>

        {/* Total Customers */}
        <div className="p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-[#526B62]">
              Total Customers
            </span>
            <span className="text-xs font-semibold text-[#0F3D2E]">
              Active Khata
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-3">
            <p className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[#0F3D2E]">
              {summary.totalCustomers}
            </p>
            <span className="text-xs text-[#526B62] tabular-nums whitespace-nowrap">
              {summary.pendingCustomersCount} pending · {summary.settledCustomersCount} settled
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
