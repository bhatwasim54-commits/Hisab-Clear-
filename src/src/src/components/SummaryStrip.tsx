import React from "react";
import { DashboardSummary } from "../utils/formatters";

interface SummaryStripProps {
  summary: DashboardSummary;
}

export const SummaryStrip: React.FC<SummaryStripProps> = ({ summary }) => {
  return (
    <section className="grid grid-cols-3 gap-2.5 px-4 pt-4">
      <div className="rounded-xl border border-[var(--color-hairline)] bg-white p-3">
        <p className="text-[11px] font-medium text-[var(--color-muted)]">Customers</p>
        <p className="mt-1 font-mono text-base font-bold text-[var(--color-ink)]">
          {summary.totalCustomers}
        </p>
      </div>

      <div className="rounded-xl border border-[var(--color-hairline)] bg-white p-3">
        <p className="text-[11px] font-medium text-[var(--color-muted)]">Udhaar (Lena)</p>
        <p className="mt-1 font-mono text-base font-bold text-[var(--color-pending-text)]">
          ₹{summary.totalReceivable.toLocaleString("en-IN")}
        </p>
      </div>

      <div className="rounded-xl border border-[var(--color-hairline)] bg-white p-3">
        <p className="text-[11px] font-medium text-[var(--color-muted)]">Jama (Dena)</p>
        <p className="mt-1 font-mono text-base font-bold text-[var(--color-jama)]">
          ₹{summary.totalPayable.toLocaleString("en-IN")}
        </p>
      </div>
    </section>
  );
};
