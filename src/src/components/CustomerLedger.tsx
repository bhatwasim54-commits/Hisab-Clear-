import React, { useState } from "react";
import { CustomerItem } from "../data/sampleData";
import {
  computeCustomerMetrics,
  getCustomerTransactionsWithRunningBalance,
  getTodayISO,
} from "../utils/formatters";

interface CustomerLedgerProps {
  customer: CustomerItem;
  onAddTransaction: (payload: {
    type: "udhaar" | "jama";
    amount: number;
    note?: string;
    date: string;
  }) => void;
  onExportStatement: () => void;
  onDeleteCustomer: () => void;
}

export const CustomerLedger: React.FC<CustomerLedgerProps> = ({
  customer,
  onAddTransaction,
  onExportStatement,
  onDeleteCustomer,
}) => {
  const [entryType, setEntryType] = useState<"udhaar" | "jama">("udhaar");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(getTodayISO());

  const metrics = computeCustomerMetrics(customer.transactions || []);
  const rows = getCustomerTransactionsWithRunningBalance(
    customer.transactions || []
  ).reverse();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) return;

    onAddTransaction({
      type: entryType,
      amount: numericAmount,
      note: note.trim() || undefined,
      date: date || getTodayISO(),
    });

    setAmount("");
    setNote("");
  };

  return (
    <section className="px-4 pt-4 pb-8 space-y-4">
      <div className="rounded-2xl border border-[var(--color-hairline)] bg-white p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[var(--color-ink)]">
              {customer.name}
            </h2>
            {customer.phone ? (
              <p className="font-mono text-xs text-[var(--color-muted)]">
                {customer.phone}
              </p>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExportStatement}
              className="rounded-lg border border-[var(--color-hairline)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink)]"
            >
              CSV
            </button>
            <button
              type="button"
              onClick={onDeleteCustomer}
              className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600"
            >
              Delete
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[var(--color-hairline)] pt-3 text-center">
          <div>
            <p className="text-[11px] text-[var(--color-muted)]">Udhaar</p>
            <p className="font-mono text-sm font-bold text-[var(--color-pending-text)]">
              ₹{metrics.totalUdhaar.toLocaleString("en-IN")}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--color-muted)]">Jama</p>
            <p className="font-mono text-sm font-bold text-[var(--color-jama)]">
              ₹{metrics.totalJama.toLocaleString("en-IN")}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--color-muted)]">Net Balance</p>
            <p className="font-mono text-sm font-bold text-[var(--color-ink)]">
              ₹{Math.abs(metrics.netBalance).toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[var(--color-hairline)] bg-white p-4 space-y-3"
      >
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setEntryType("udhaar")}
            className={`rounded-xl py-2 text-xs font-semibold ${
              entryType === "udhaar"
                ? "bg-[var(--color-pending)] text-white"
                : "border border-[var(--color-hairline)] text-[var(--color-ink)]"
            }`}
          >
            + Udhaar (Diya)
          </button>
          <button
            type="button"
            onClick={() => setEntryType("jama")}
            className={`rounded-xl py-2 text-xs font-semibold ${
              entryType === "jama"
                ? "bg-[var(--color-jama)] text-white"
                : "border border-[var(--color-hairline)] text-[var(--color-ink)]"
            }`}
          >
            + Jama (Liya)
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="1"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount (₹)"
            className="rounded-xl border border-[var(--color-hairline)] px-3 py-2 font-mono text-sm outline-none focus:border-[var(--color-forest)]"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border border-[var(--color-hairline)] px-3 py-2 text-sm outline-none focus:border-[var(--color-forest)]"
          />
        </div>

        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Note (optional)"
          className="w-full rounded-xl border border-[var(--color-hairline)] px-3 py-2 text-sm outline-none focus:border-[var(--color-forest)]"
        />

        <button
          type="submit"
          className="w-full rounded-xl bg-[var(--color-forest)] py-2.5 text-xs font-semibold text-white hover:bg-[var(--color-forest-hover)]"
        >
          Save Entry
        </button>
      </form>

      <div className="space-y-2">
        {rows.map((txn) => (
          <div
            key={txn.id}
            className="flex items-center justify-between rounded-xl border border-[var(--color-hairline)] bg-white px-3.5 py-2.5"
          >
            <div>
              <p className="text-xs font-semibold text-[var(--color-ink)]">
                {txn.type === "udhaar" ? "Udhaar" : "Jama"}
                {txn.note ? ` · ${txn.note}` : ""}
              </p>
              <p className="font-mono text-[11px] text-[var(--color-muted)]">
                {txn.date}
              </p>
            </div>
            <div className="text-right">
              <p
                className={`font-mono text-xs font-bold ${
                  txn.type === "udhaar"
                    ? "text-[var(--color-pending-text)]"
                    : "text-[var(--color-jama)]"
                }`}
              >
                {txn.type === "udhaar" ? "+" : "-"}₹
                {txn.amount.toLocaleString("en-IN")}
              </p>
              <p className="font-mono text-[10px] text-[var(--color-muted)]">
                Bal: ₹{Math.abs(txn.runningBalance).toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
