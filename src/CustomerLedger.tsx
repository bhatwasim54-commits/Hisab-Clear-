import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Download,
  Pencil,
  Phone,
  Send,
  Trash2,
} from 'lucide-react';
import type { CustomerMetrics, TransactionWithBalance } from '../types';
import {
  formatDateDisplay,
  formatINR,
  formatPhoneDisplay,
  getInitials,
} from '../utils/formatters';

interface CustomerLedgerProps {
  metrics: CustomerMetrics | null;
  transactions: TransactionWithBalance[];
  isPro: boolean;
  onBackMobile: () => void;
  onGiveCredit: () => void;
  onReceivePayment: () => void;
  onSendHisaab: () => void;
  onEditCustomer: () => void;
  onDeleteTransaction: (txId: string) => void;
  onExportStatement: () => void;
  onGoPro: () => void;
}

export function CustomerLedger({
  metrics,
  transactions,
  isPro,
  onBackMobile,
  onGiveCredit,
  onReceivePayment,
  onSendHisaab,
  onEditCustomer,
  onDeleteTransaction,
  onExportStatement,
  onGoPro,
}: CustomerLedgerProps) {
  const [confirmDeleteTxId, setConfirmDeleteTxId] = useState<string | null>(null);

  if (!metrics) {
    return (
      <section
        aria-label="Customer ledger empty state"
        className="bg-white border border-[#DCE8E1] rounded-2xl p-8 sm:p-12 flex flex-col items-center justify-center text-center min-h-[420px]"
      >
        <div className="w-12 h-12 rounded-2xl bg-[#ECF6F0] text-[#0F3D2E] flex items-center justify-center font-bold text-lg">
          ₹
        </div>
        <h2 className="mt-4 text-lg font-bold text-[#0F241D]">
          Select a customer to view their ledger
        </h2>
        <p className="mt-1.5 text-sm text-[#526B62] max-w-sm">
          Choose any customer from the directory to record Udhaar credit, log Jama payments, or send a one-tap hisaab summary.
        </p>
      </section>
    );
  }

  const { customer, totalGiven, totalPaid, netPending } = metrics;
  const isPending = netPending > 0;
  const isAdvance = netPending < 0;

  return (
    <section
      aria-label={`Ledger for ${customer.name}`}
      className="bg-white border border-[#DCE8E1] rounded-2xl overflow-hidden flex flex-col"
    >
      {/* Top Customer Header */}
      <div className="p-4 sm:p-6 border-b border-[#DCE8E1]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackMobile}
              aria-label="Back to customer list"
              className="lg:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#0F3D2E] hover:bg-[#F2F7F4]"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-11 h-11 rounded-full bg-[#0F3D2E] text-white flex items-center justify-center text-sm font-bold shrink-0">
              {getInitials(customer.name)}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-[#0F241D] truncate">
                {customer.name}
              </h2>
              <div className="mt-0.5 flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs sm:text-sm text-[#526B62]">
                {customer.phone ? (
                  <a
                    href={`tel:${customer.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1 text-[#0F3D2E] hover:underline tabular-nums font-medium"
                  >
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                    {formatPhoneDisplay(customer.phone)}
                  </a>
                ) : (
                  <span>No phone saved</span>
                )}
                {customer.businessNote ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{customer.businessNote}</span>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={isPro ? onExportStatement : onGoPro}
              title={isPro ? 'Export customer statement CSV' : 'Pro feature: Export statement CSV'}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl border border-[#DCE8E1] text-xs font-semibold text-[#0F3D2E] hover:bg-[#F7FBF8] transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {isPro ? 'Export CSV' : 'CSV (Pro)'}
              </span>
            </button>
            <button
              type="button"
              onClick={onEditCustomer}
              aria-label={`Edit ${customer.name}`}
              className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-xl border border-[#DCE8E1] text-[#526B62] hover:text-[#0F241D] hover:bg-[#F7FBF8] transition-colors"
            >
              <Pencil className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3-Column Balance Breakdown */}
        <div className="mt-5 grid grid-cols-3 divide-x divide-[#DCE8E1] border-t border-b border-[#DCE8E1] py-3.5">
          <div className="pr-2 sm:pr-4">
            <p className="text-[11px] sm:text-xs font-medium text-[#526B62]">
              Total Given (Udhaar)
            </p>
            <p className="mt-1 text-base sm:text-xl font-bold tabular-nums text-[#0F241D]">
              {formatINR(totalGiven)}
            </p>
          </div>

          <div className="px-2 sm:px-4">
            <p className="text-[11px] sm:text-xs font-medium text-[#526B62]">
              Total Paid (Jama)
            </p>
            <p className="mt-1 text-base sm:text-xl font-bold tabular-nums text-[#16A34A]">
              {formatINR(totalPaid)}
            </p>
          </div>

          <div className="pl-2 sm:pl-4">
            <p className="text-[11px] sm:text-xs font-medium text-[#526B62]">
              {isAdvance ? 'Advance Credit' : 'Net Pending'}
            </p>
            <p
              className={`mt-1 text-base sm:text-xl font-bold tabular-nums ${
                isPending ? 'text-[#B45309]' : 'text-[#16A34A]'
              }`}
            >
              {formatINR(Math.abs(netPending))}
            </p>
          </div>
        </div>

        {/* Prominent 1-Tap Send Hisaab + Entry Buttons */}
        <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <button
            type="button"
            onClick={onSendHisaab}
            className="sm:flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#0B2E22] active:scale-[0.99] text-white text-sm font-semibold transition-all duration-150 whitespace-nowrap"
          >
            <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
            Send Hisaab (1-Tap)
          </button>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
            <button
              type="button"
              onClick={onGiveCredit}
              className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#F59E0B]/45 text-[#92400E] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <ArrowUpRight className="w-4 h-4 shrink-0 text-[#D97706]" aria-hidden="true" />
              <span>+ Give Credit</span>
            </button>

            <button
              type="button"
              onClick={onReceivePayment}
              className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#F0FDF4] hover:bg-[#DCFCE7] border border-[#16A34A]/40 text-[#15803D] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <ArrowDownLeft className="w-4 h-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
              <span>+ Payment Jama</span>
            </button>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="flex-1">
        <div className="px-4 sm:px-6 py-3 bg-[#F7FBF8] border-b border-[#DCE8E1] flex items-center justify-between">
          <h3 className="text-xs font-semibold text-[#526B62]">
            Transaction History
          </h3>
          <span className="text-xs text-[#526B62] tabular-nums">
            {transactions.length} {transactions.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {transactions.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-[#0F241D]">No transactions recorded yet</p>
            <p className="mt-1 text-xs text-[#526B62] max-w-xs mx-auto">
              Record a credit sale (Udhaar) or log a payment received (Jama) using the buttons above.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#EAF2ED]">
            {transactions.map((tx) => {
              const isUdhaar = tx.type === 'udhaar';
              const isConfirming = confirmDeleteTxId === tx.id;

              return (
                <div
                  key={tx.id}
                  className="px-4 sm:px-6 py-3.5 flex items-start justify-between gap-3 hover:bg-[#FAFDFB] transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-xs font-semibold ${
                          isUdhaar ? 'text-[#B45309]' : 'text-[#16A34A]'
                        }`}
                      >
                        {isUdhaar ? 'Credit Given (Udhaar)' : 'Payment Received (Jama)'}
                      </span>
                      {tx.paymentMode ? (
                        <span className="text-xs text-[#526B62]">
                          <span aria-hidden="true">· </span>
                          {tx.paymentMode}
                        </span>
                      ) : null}
                      <span className="text-xs text-[#526B62] tabular-nums">
                        <span aria-hidden="true">· </span>
                        {formatDateDisplay(tx.date)}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-[#0F241D] break-words">
                      {tx.note || (isUdhaar ? 'Goods / service on credit' : `Received via ${tx.paymentMode ?? 'Cash'}`)}
                    </p>
                  </div>

                  <div className="flex items-start gap-2.5 shrink-0">
                    <div className="text-right">
                      <p
                        className={`text-sm sm:text-base font-bold tabular-nums ${
                          isUdhaar ? 'text-[#B45309]' : 'text-[#16A34A]'
                        }`}
                      >
                        {isUdhaar ? '+' : '-'}
                        {formatINR(tx.amount)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#526B62] tabular-nums">
                        Bal: {formatINR(tx.runningBalance)}
                      </p>
                    </div>

                    {isConfirming ? (
                      <div className="flex items-center gap-1 pt-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteTransaction(tx.id);
                            setConfirmDeleteTxId(null);
                          }}
                          className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#DC2626] text-white text-xs font-semibold hover:bg-[#B91C1C]"
                        >
                          Remove
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteTxId(null)}
                          className="min-h-[32px] px-2 py-1 rounded-lg border border-[#DCE8E1] text-xs font-medium text-[#526B62] hover:text-[#0F241D]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteTxId(tx.id)}
                        aria-label="Delete transaction"
                        className="min-h-[36px] min-w-[36px] -mr-1.5 flex items-center justify-center rounded-lg text-[#8AA399] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
