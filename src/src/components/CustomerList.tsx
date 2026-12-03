import React from "react";
import { CustomerItem } from "../data/sampleData";
import { computeCustomerMetrics } from "../utils/formatters";

interface CustomerListProps {
  customers: CustomerItem[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectCustomer: (customerId: string) => void;
  onOpenAddCustomer: () => void;
}

export const CustomerList: React.FC<CustomerListProps> = ({
  customers,
  searchQuery,
  onSearchChange,
  onSelectCustomer,
  onOpenAddCustomer,
}) => {
  const filtered = customers.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      (c.phone || "").toLowerCase().includes(q)
    );
  });

  return (
    <section className="px-4 pt-4 pb-6">
      <div className="mb-3 flex items-center gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search customer by name or phone..."
          className="w-full rounded-xl border border-[var(--color-hairline)] bg-white px-3.5 py-2.5 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-forest)]"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--color-hairline)] bg-white p-6 text-center">
          <p className="text-sm font-medium text-[var(--color-ink)]">
            No customers found
          </p>
          <p className="mt-1 text-xs text-[var(--color-muted)]">
            Add a customer to start recording Udhaar &amp; Jama entries.
          </p>
          <button
            type="button"
            onClick={onOpenAddCustomer}
            className="mt-4 rounded-xl bg-[var(--color-forest)] px-4 py-2 text-xs font-semibold text-white"
          >
            + Add Customer
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((customer) => {
            const { netBalance } = computeCustomerMetrics(
              customer.transactions || []
            );
            const isUdhaar = netBalance > 0;
            const isJama = netBalance < 0;

            return (
              <button
                key={customer.id}
                type="button"
                onClick={() => onSelectCustomer(customer.id)}
                className="flex w-full items-center justify-between rounded-2xl border border-[var(--color-hairline)] bg-white p-3.5 text-left transition hover:border-[var(--color-forest)]"
              >
                <div className="min-w-0 pr-3">
                  <p className="truncate text-sm font-semibold text-[var(--color-ink)]">
                    {customer.name}
                  </p>
                  {customer.phone ? (
                    <p className="mt-0.5 font-mono text-xs text-[var(--color-muted)]">
                      {customer.phone}
                    </p>
                  ) : null}
                </div>

                <div className="text-right shrink-0">
                  <p
                    className={`font-mono text-sm font-bold ${
                      isUdhaar
                        ? "text-[var(--color-pending-text)]"
                        : isJama
                        ? "text-[var(--color-jama)]"
                        : "text-[var(--color-muted)]"
                    }`}
                  >
                    ₹{Math.abs(netBalance).toLocaleString("en-IN")}
                  </p>
                  <p className="text-[11px] font-medium text-[var(--color-muted)]">
                    {isUdhaar ? "Udhaar (Lena)" : isJama ? "Jama (Dena)" : "Settled"}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
