import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type {
  AppData,
  AppView,
  Customer,
  CustomerFilter,
  CustomerSort,
  MessageLanguage,
  PaymentMode,
  Transaction,
  TransactionType,
} from './types';
import { createSampleAppData, STORAGE_KEY } from './data/sampleData';
import {
  buildCustomerStatementCSV,
  computeCustomerMetrics,
  computeDashboardSummary,
  generateId,
  getCustomerTransactionsWithRunningBalance,
  getTodayISO,
  triggerFileDownload,
  validateBackupPayload,
} from './utils/formatters';
import { TopBar } from './components/TopBar';
import { SummaryStrip } from './components/SummaryStrip';
import { CustomerList } from './components/CustomerList';
import { CustomerLedger } from './components/CustomerLedger';
import {
  AddCustomerModal,
  AddTransactionModal,
  EditCustomerModal,
  ShareHisaabModal,
} from './components/Modals';
import { BackupRestoreView } from './components/BackupRestoreView';
import { GoProView } from './components/GoProView';
import { AdBannerAndFooter } from './components/AdBannerAndFooter';

function loadInitialData(): AppData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      const checked = validateBackupPayload(parsed);
      if (checked.valid && checked.data) {
        return checked.data;
      }
    }
  } catch {
    // Fall back to sample data if storage is unavailable or corrupted
  }
  return createSampleAppData();
}

export default function App() {
  const [data, setData] = useState<AppData>(() => loadInitialData());
  const [activeView, setActiveView] = useState<AppView>('ledger');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    () => data.customers[0]?.id ?? null
  );
  const [mobileLedgerOpen, setMobileLedgerOpen] = useState(false);

  // Search, filter & sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<CustomerFilter>('all');
  const [sortBy, setSortBy] = useState<CustomerSort>('pending_desc');

  // Active modals
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [showEditCustomer, setShowEditCustomer] = useState(false);
  const [transactionModalType, setTransactionModalType] = useState<TransactionType | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);

  // Non-blocking toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Persist to localStorage whenever app data changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [data]);

  const allCustomerMetrics = useMemo(
    () => computeCustomerMetrics(data.customers, data.transactions),
    [data.customers, data.transactions]
  );

  const dashboardSummary = useMemo(
    () => computeDashboardSummary(allCustomerMetrics, data.transactions),
    [allCustomerMetrics, data.transactions]
  );

  const filteredCustomers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const digitsQuery = searchQuery.replace(/\D/g, '');

    const filtered = allCustomerMetrics.filter((item) => {
      if (filter === 'pending' && item.netPending <= 0) return false;
      if (filter === 'settled' && item.netPending > 0) return false;

      if (!query) return true;
      const nameMatch = item.customer.name.toLowerCase().includes(query);
      const phoneDigits = item.customer.phone.replace(/\D/g, '');
      const phoneMatch =
        item.customer.phone.toLowerCase().includes(query) ||
        (digitsQuery.length > 0 && phoneDigits.includes(digitsQuery));
      const noteMatch = (item.customer.businessNote ?? '').toLowerCase().includes(query);
      return nameMatch || phoneMatch || noteMatch;
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'pending_desc') {
        if (b.netPending !== a.netPending) return b.netPending - a.netPending;
        return a.customer.name.localeCompare(b.customer.name);
      }
      if (sortBy === 'recent') {
        const dateA = a.lastTransactionDate ?? '';
        const dateB = b.lastTransactionDate ?? '';
        if (dateB !== dateA) return dateB.localeCompare(dateA);
        return a.customer.name.localeCompare(b.customer.name);
      }
      return a.customer.name.localeCompare(b.customer.name);
    });
  }, [allCustomerMetrics, searchQuery, filter, sortBy]);

  const selectedMetrics = useMemo(
    () => allCustomerMetrics.find((m) => m.customer.id === selectedCustomerId) ?? null,
    [allCustomerMetrics, selectedCustomerId]
  );

  const selectedTransactions = useMemo(
    () =>
      selectedCustomerId
        ? getCustomerTransactionsWithRunningBalance(selectedCustomerId, data.transactions)
        : [],
    [selectedCustomerId, data.transactions]
  );

  // Handlers
  const handleSelectCustomer = (customerId: string) => {
    setSelectedCustomerId(customerId);
    setMobileLedgerOpen(true);
  };

  const handleAddCustomer = (payload: {
    name: string;
    phone: string;
    openingBalance: number;
    businessNote: string;
  }) => {
    const nowISO = new Date().toISOString();
    const newCustomer: Customer = {
      id: generateId('cust'),
      name: payload.name,
      phone: payload.phone,
      businessNote: payload.businessNote || undefined,
      createdAt: nowISO,
    };

    const newTransactions: Transaction[] = [...data.transactions];
    if (payload.openingBalance > 0) {
      newTransactions.push({
        id: generateId('tx'),
        customerId: newCustomer.id,
        type: 'udhaar',
        amount: payload.openingBalance,
        note: 'Opening Balance',
        date: getTodayISO(),
        createdAt: nowISO,
      });
    }

    setData((prev) => ({
      ...prev,
      updatedAt: nowISO,
      customers: [newCustomer, ...prev.customers],
      transactions: newTransactions,
    }));
    setSelectedCustomerId(newCustomer.id);
    setActiveView('ledger');
    setMobileLedgerOpen(true);
    setShowAddCustomer(false);
    showToast(`Added ${newCustomer.name} to your ledger`);
  };

  const handleUpdateCustomer = (payload: {
    id: string;
    name: string;
    phone: string;
    businessNote: string;
  }) => {
    setData((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      customers: prev.customers.map((c) =>
        c.id === payload.id
          ? {
              ...c,
              name: payload.name,
              phone: payload.phone,
              businessNote: payload.businessNote || undefined,
            }
          : c
      ),
    }));
    setShowEditCustomer(false);
    showToast(`Updated ${payload.name}`);
  };

  const handleDeleteCustomer = (customerId: string) => {
    const removed = data.customers.find((c) => c.id === customerId);
    const remainingCustomers = data.customers.filter((c) => c.id !== customerId);
    setData((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      customers: remainingCustomers,
      transactions: prev.transactions.filter((t) => t.customerId !== customerId),
    }));
    setSelectedCustomerId(remainingCustomers[0]?.id ?? null);
    setMobileLedgerOpen(false);
    setShowEditCustomer(false);
    if (removed) showToast(`Removed ${removed.name}`);
  };

  const handleAddTransaction = (payload: {
    type: TransactionType;
    amount: number;
    note: string;
    paymentMode?: PaymentMode;
    date: string;
  }) => {
    if (!selectedCustomerId) return;
    const nowISO = new Date().toISOString();
    const newTx: Transaction = {
      id: generateId('tx'),
      customerId: selectedCustomerId,
      type: payload.type,
      amount: payload.amount,
      note: payload.note,
      paymentMode: payload.paymentMode,
      date: payload.date,
      createdAt: nowISO,
    };

    setData((prev) => ({
      ...prev,
      updatedAt: nowISO,
      transactions: [...prev.transactions, newTx],
    }));
    setTransactionModalType(null);
    showToast(
      payload.type === 'udhaar'
        ? 'Credit (Udhaar) entry recorded'
        : 'Payment received (Jama) recorded'
    );
  };

  const handleDeleteTransaction = (txId: string) => {
    setData((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      transactions: prev.transactions.filter((t) => t.id !== txId),
    }));
    showToast('Transaction removed');
  };

  const handleUpdateShopName = (shopName: string) => {
    setData((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      settings: {
        ...prev.settings,
        shopName,
      },
    }));
  };

  const handleUpdateLanguage = (defaultLanguage: MessageLanguage) => {
    setData((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      settings: {
        ...prev.settings,
        defaultLanguage,
      },
    }));
  };

  const handleTogglePro = (isPro: boolean) => {
    setData((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      settings: {
        ...prev.settings,
        isPro,
      },
    }));
    showToast(
      isPro
        ? 'HisaabClear Pro preview activated — ads hidden & CSV unlocked'
        : 'Switched back to Free Plan'
    );
  };

  const handleImportReplace = (imported: AppData) => {
    setData(imported);
    setSelectedCustomerId(imported.customers[0]?.id ?? null);
    setMobileLedgerOpen(false);
    setActiveView('ledger');
    showToast(`Restored ${imported.customers.length} customers from backup`);
  };

  const handleImportMerge = (imported: AppData) => {
    const existingCustomerIds = new Set(data.customers.map((c) => c.id));
    const existingTxIds = new Set(data.transactions.map((t) => t.id));

    const mergedCustomers = [
      ...data.customers,
      ...imported.customers.filter((c) => !existingCustomerIds.has(c.id)),
    ];
    const mergedTransactions = [
      ...data.transactions,
      ...imported.transactions.filter((t) => !existingTxIds.has(t.id)),
    ];

    setData((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      customers: mergedCustomers,
      transactions: mergedTransactions,
    }));
    setActiveView('ledger');
    showToast(`Merged backup — ${mergedCustomers.length} total customers`);
  };

  const handleResetSampleData = () => {
    const sample = createSampleAppData();
    setData(sample);
    setSelectedCustomerId(sample.customers[0]?.id ?? null);
    setMobileLedgerOpen(false);
    setActiveView('ledger');
    showToast('Sample customer records restored');
  };

  const handleExportCustomerStatement = () => {
    if (!selectedMetrics) return;
    const csv = buildCustomerStatementCSV(selectedMetrics.customer, selectedTransactions);
    const safeName = selectedMetrics.customer.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const filename = `${safeName || 'customer'}-statement-${getTodayISO()}.csv`;
    triggerFileDownload(csv, filename, 'text/csv;charset=utf-8;');
    showToast(`Exported ${filename}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FBF8] text-[#0F241D]">
      <TopBar
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          if (view === 'ledger') {
            setMobileLedgerOpen(false);
          }
        }}
        onAddCustomer={() => setShowAddCustomer(true)}
        isPro={data.settings.isPro}
      />

      {/* Non-blocking Toast */}
      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-4 left-4 sm:left-auto sm:w-auto sm:max-w-md z-50 bg-[#0F3D2E] text-white px-4 py-3 rounded-xl shadow-lg flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-medium truncate">{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="text-white/70 hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : null}

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-5 sm:py-6">
        {activeView === 'ledger' ? (
          <div className="space-y-5">
            {/* Top Summary Strip */}
            <SummaryStrip summary={dashboardSummary} />

            {/* Responsive Master-Detail Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div
                className={`lg:col-span-5 xl:col-span-4 ${
                  mobileLedgerOpen ? 'hidden lg:block' : 'block'
                }`}
              >
                <CustomerList
                  customers={filteredCustomers}
                  totalCount={data.customers.length}
                  selectedCustomerId={selectedCustomerId}
                  searchQuery={searchQuery}
                  filter={filter}
                  sortBy={sortBy}
                  onSearchChange={setSearchQuery}
                  onFilterChange={setFilter}
                  onSortChange={setSortBy}
                  onSelectCustomer={handleSelectCustomer}
                  onAddCustomer={() => setShowAddCustomer(true)}
                />
              </div>

              <div
                className={`lg:col-span-7 xl:col-span-8 ${
                  mobileLedgerOpen ? 'block' : 'hidden lg:block'
                }`}
              >
                <CustomerLedger
                  metrics={selectedMetrics}
                  transactions={selectedTransactions}
                  isPro={data.settings.isPro}
                  onBackMobile={() => setMobileLedgerOpen(false)}
                  onGiveCredit={() => setTransactionModalType('udhaar')}
                  onReceivePayment={() => setTransactionModalType('jama')}
                  onSendHisaab={() => setShowShareModal(true)}
                  onEditCustomer={() => setShowEditCustomer(true)}
                  onDeleteTransaction={handleDeleteTransaction}
                  onExportStatement={handleExportCustomerStatement}
                  onGoPro={() => setActiveView('pro')}
                />
              </div>
            </div>
          </div>
        ) : null}

        {activeView === 'backup' ? (
          <BackupRestoreView
            data={data}
            customerMetrics={allCustomerMetrics}
            onImportReplace={handleImportReplace}
            onImportMerge={handleImportMerge}
            onResetSampleData={handleResetSampleData}
            onUpdateShopName={handleUpdateShopName}
            onGoPro={() => setActiveView('pro')}
            onNotify={showToast}
          />
        ) : null}

        {activeView === 'pro' ? (
          <GoProView
            isPro={data.settings.isPro}
            customerCount={data.customers.length}
            onTogglePro={handleTogglePro}
            onBackToLedger={() => setActiveView('ledger')}
          />
        ) : null}
      </main>

      <AdBannerAndFooter
        isPro={data.settings.isPro}
        onGoPro={() => setActiveView('pro')}
      />

      {/* Modals */}
      {showAddCustomer ? (
        <AddCustomerModal
          currentCustomerCount={data.customers.length}
          isPro={data.settings.isPro}
          onClose={() => setShowAddCustomer(false)}
          onSave={handleAddCustomer}
          onGoPro={() => setActiveView('pro')}
        />
      ) : null}

      {showEditCustomer && selectedMetrics ? (
        <EditCustomerModal
          customer={selectedMetrics.customer}
          onClose={() => setShowEditCustomer(false)}
          onUpdate={handleUpdateCustomer}
          onDelete={handleDeleteCustomer}
        />
      ) : null}

      {transactionModalType && selectedMetrics ? (
        <AddTransactionModal
          customerName={selectedMetrics.customer.name}
          currentPending={selectedMetrics.netPending}
          type={transactionModalType}
          onClose={() => setTransactionModalType(null)}
          onSave={handleAddTransaction}
        />
      ) : null}

      {showShareModal && selectedMetrics ? (
        <ShareHisaabModal
          metrics={selectedMetrics}
          shopName={data.settings.shopName}
          defaultLanguage={data.settings.defaultLanguage}
          onUpdateShopName={handleUpdateShopName}
          onUpdateLanguage={handleUpdateLanguage}
          onClose={() => setShowShareModal(false)}
          onNotify={showToast}
        />
      ) : null}
    </div>
  );
}
