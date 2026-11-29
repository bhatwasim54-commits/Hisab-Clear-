import { ChevronRight, Search, UserPlus, X } from 'lucide-react';
import type { CustomerFilter, CustomerMetrics, CustomerSort } from '../types';
import {
  formatDateDisplay,
  formatINR,
  formatPhoneDisplay,
  getInitials,
} from '../utils/formatters';

interface CustomerListProps {
  customers: CustomerMetrics[];
  totalCount: number;
  selectedCustomerId: string | null;
  searchQuery: string;
  filter: CustomerFilter;
  sortBy: CustomerSort;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: CustomerFilter) => void;
  onSortChange: (value: CustomerSort) => void;
  onSelectCustomer: (customerId: string) => void;
  onAddCustomer: () => void;
}

export function CustomerList({
  customers,
  totalCount,
  selectedCustomerId,
  searchQuery,
  filter,
  sortBy,
  onSearchChange,
  onFilterChange,
  onSortChange,
  onSelectCustomer,
  onAddCustomer,
}: CustomerListProps) {
  const filterTabs: { id: CustomerFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'Pending' },
    { id: 'settled', label: 'Settled' },
  ];

  return (
    <section
      aria-label="Customer directory"
      className="bg-white border border-[#DCE8E1] rounded-2xl flex flex-col overflow-hidden"
    >
      {/* Search & Controls Header */}
      <div className="p-4 border-b border-[#DCE8E1] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#0F241D]">
            Customers
          </h2>
          <button
            type="button"
            onClick={onAddCustomer}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0F3D2E] bg-[#ECF6F0] hover:bg-[#DCEFE4] transition-colors whitespace-nowrap shrink-0"
          >
            <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
            + Add New Customer
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#526B62] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by customer name or phone..."
            aria-label="Search customers by name or phone number"
            className="w-full min-h-[44px] pl-10 pr-10 py-2.5 text-sm bg-[#F7FBF8] border border-[#DCE8E1] rounded-xl text-[#0F241D] placeholder:text-[#6D857C] focus:bg-white focus:border-[#0F3D2E] focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-[#526B62] hover:text-[#0F241D] rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Segmented Control + Sort */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div
            role="tablist"
            aria-label="Filter customers by balance status"
            className="inline-flex items-center p-1 bg-[#F2F7F4] rounded-xl"
          >
            {filterTabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => onFilterChange(tab.id)}
                  className={`px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#0F3D2E] shadow-xs'
                      : 'text-[#526B62] hover:text-[#0F241D]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <label className="inline-flex items-center gap-1.5 text-xs text-[#526B62]">
            <span className="sr-only">Sort customers</span>
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as CustomerSort)}
              className="min-h-[36px] px-2.5 py-1 text-xs font-medium bg-[#F7FBF8] border border-[#DCE8E1] rounded-lg text-[#0F241D] focus:border-[#0F3D2E] focus:outline-none"
            >
              <option value="pending_desc">Highest Pending</option>
              <option value="recent">Recent Activity</option>
              <option value="name_asc">Name (A–Z)</option>
            </select>
          </label>
        </div>
      </div>

      {/* Customer Rows */}
      <div className="divide-y divide-[#EAF2ED] lg:max-h-[620px] lg:overflow-y-auto">
        {customers.length === 0 ? (
          <div className="px-6 py-12 text-center">
            {totalCount === 0 ? (
              <>
                <p className="text-sm font-semibold text-[#0F241D]">No customers yet</p>
                <p className="mt-1 text-xs text-[#526B62] max-w-xs mx-auto">
                  Add your first customer to start tracking Udhaar, Jama payments, and one-tap hisaab reminders.
                </p>
                <button
                  type="button"
                  onClick={onAddCustomer}
                  className="mt-4 inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#0F3D2E] text-white text-sm font-semibold hover:bg-[#0B2E22] transition-colors"
                >
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  Add First Customer
                </button>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-[#0F241D]">No matching customers</p>
                <p className="mt-1 text-xs text-[#526B62]">
                  Try another name, phone number, or switch the balance filter.
                </p>
                {(searchQuery || filter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      onSearchChange('');
                      onFilterChange('all');
                    }}
                    className="mt-3 inline-flex items-center min-h-[40px] px-4 py-2 rounded-xl border border-[#DCE8E1] text-xs font-semibold text-[#0F3D2E] hover:bg-[#F7FBF8]"
                  >
                    Reset search &amp; filters
                  </button>
                )}
              </>
            )}
          </div>
        ) : (
          customers.map((item) => {
            const isSelected = item.customer.id === selectedCustomerId;
            const isPending = item.netPending > 0;
            const isAdvance = item.netPending < 0;

            return (
              <button
                key={item.customer.id}
                type="button"
                onClick={() => onSelectCustomer(item.customer.id)}
                className={`w-full text-left px-4 py-3.5 min-h-[72px] flex items-center justify-between gap-3 transition-colors duration-150 ${
                  isSelected
                    ? 'bg-[#EEF6F1]'
                    : 'bg-white hover:bg-[#F7FBF8] active:bg-[#EEF6F1]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      isSelected
                        ? 'bg-[#0F3D2E] text-white'
                        : isPending
                          ? 'bg-[#FEF3C7] text-[#92400E]'
                          : 'bg-[#E6F4EC] text-[#0F3D2E]'
                    }`}
                  >
                    {getInitials(item.customer.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F241D] truncate">
                      {item.customer.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#526B62] truncate tabular-nums">
                      {item.customer.phone ? formatPhoneDisplay(item.customer.phone) : 'No phone'}
                      {item.lastTransactionDate ? (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>{formatDateDisplay(item.lastTransactionDate)}</span>
                        </>
                      ) : null}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right">
                    <p
                      className={`text-sm font-bold tabular-nums ${
                        isPending
                          ? 'text-[#B45309]'
                          : 'text-[#16A34A]'
                      }`}
                    >
                      {formatINR(Math.abs(item.netPending))}
                    </p>
                    <p
                      className={`text-[11px] font-medium ${
                        isPending
                          ? 'text-[#B45309]'
                          : isAdvance
                            ? 'text-[#16A34A]'
                            : 'text-[#526B62]'
                      }`}
                    >
                      {isPending ? 'Pending' : isAdvance ? 'Advance' : 'Settled'}
                    </p>
                  </div>
                  <ChevronRight
                    className="w-4 h-4 text-[#8AA399] lg:hidden shrink-0"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })
        )}
      </div>
    </section>
  );
}
