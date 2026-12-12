import type {
  AppData,
  Customer,
  CustomerMetrics,
  DashboardSummary,
  MessageLanguage,
  Transaction,
  TransactionWithBalance,
} from '../types';

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function computeCustomerMetrics(
  customers: Customer[],
  transactions: Transaction[]
): CustomerMetrics[] {
  return customers.map((customer) => {
    const customerTransactions = transactions.filter(
      (transaction) => transaction.customerId === customer.id
    );
    const totalGiven = customerTransactions
      .filter((transaction) => transaction.type === 'udhaar')
      .reduce((total, transaction) => total + transaction.amount, 0);
    const totalPaid = customerTransactions
      .filter((transaction) => transaction.type === 'jama')
      .reduce((total, transaction) => total + transaction.amount, 0);
    const latestTransaction = customerTransactions
      .map((transaction) => transaction.date)
      .sort()
      .at(-1);

    return {
      customer,
      totalGiven,
      totalPaid,
      netPending: totalGiven - totalPaid,
      transactionCount: customerTransactions.length,
      lastTransactionDate: latestTransaction ?? null,
    };
  });
}

export function computeDashboardSummary(
  customerMetrics: CustomerMetrics[],
  transactions: Transaction[]
): DashboardSummary {
  const todayPayments = transactions.filter(
    (transaction) => transaction.type === 'jama' && transaction.date === getTodayISO()
  );

  return {
    totalPendingToReceive: customerMetrics.reduce(
      (total, metrics) => total + Math.max(metrics.netPending, 0),
      0
    ),
    totalReceivedToday: todayPayments.reduce(
      (total, transaction) => total + transaction.amount,
      0
    ),
    totalCustomers: customerMetrics.length,
    pendingCustomersCount: customerMetrics.filter((metrics) => metrics.netPending > 0).length,
    settledCustomersCount: customerMetrics.filter((metrics) => metrics.netPending <= 0).length,
    todayPaymentsCount: todayPayments.length,
  };
}

export function getCustomerTransactionsWithRunningBalance(
  customerId: string,
  transactions: Transaction[]
): TransactionWithBalance[] {
  const customerTransactions = transactions
    .filter((transaction) => transaction.customerId === customerId)
    .sort((a, b) => {
      const byDate = a.date.localeCompare(b.date);
      return byDate || a.createdAt.localeCompare(b.createdAt);
    });

  let runningBalance = 0;
  return customerTransactions.map((transaction) => {
    runningBalance += transaction.type === 'udhaar' ? transaction.amount : -transaction.amount;
    return { ...transaction, runningBalance };
  });
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDateDisplay(dateISO: string | null): string {
  if (!dateISO) return '';
  const date = new Date(`${dateISO}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? dateISO
    : new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

export function formatFullDate(dateISO: string): string {
  return formatDateDisplay(dateISO);
}

export function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  return phone;
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function buildCustomerStatementCSV(
  customer: Customer,
  transactions: TransactionWithBalance[]
): string {
  const rows = [
    ['Date', 'Type', 'Note', 'Payment mode', 'Amount', 'Balance'],
    ...transactions.map((transaction) => [
      transaction.date,
      transaction.type.toUpperCase(),
      transaction.note,
      transaction.paymentMode ?? '',
      String(transaction.amount),
      String(transaction.runningBalance),
    ]),
  ];
  return rows.map((row) => row.map(csvCell).join(',')).join('\n');
}

export function buildCustomersSummaryCSV(customerMetrics: CustomerMetrics[]): string {
  const rows = [
    ['Customer', 'Phone', 'Total Udhaar', 'Total Jama', 'Net Pending', 'Transactions'],
    ...customerMetrics.map(({ customer, totalGiven, totalPaid, netPending, transactionCount }) => [
      customer.name,
      customer.phone,
      String(totalGiven),
      String(totalPaid),
      String(netPending),
      String(transactionCount),
    ]),
  ];
  return rows.map((row) => row.map(csvCell).join(',')).join('\n');
}

export function generateHisaabMessage({
  customerName,
  shopName,
  totalGiven,
  totalPaid,
  netPending,
  dateISO,
  language,
}: {
  customerName: string;
  shopName: string;
  totalGiven: number;
  totalPaid: number;
  netPending: number;
  dateISO: string;
  language: MessageLanguage;
}): string {
  const pendingLabel = netPending >= 0 ? 'Pending amount' : 'Advance amount';
  const amount = formatINR(Math.abs(netPending));
  const date = formatDateDisplay(dateISO);

  if (language === 'hinglish') {
    return `Assalamualaikum ${customerName},\n\n${shopName} ka aapka hisaab (${date}):\nTotal Udhaar: ${formatINR(totalGiven)}\nTotal Jama: ${formatINR(totalPaid)}\n${pendingLabel}: ${amount}\n\nShukriya!`;
  }

  return `Hello ${customerName},\n\nHere is your account summary from ${shopName} as of ${date}:\nTotal credit: ${formatINR(totalGiven)}\nTotal payments: ${formatINR(totalPaid)}\n${pendingLabel}: ${amount}\n\nThank you!`;
}

export function triggerFileDownload(
  content: string,
  filename: string,
  mimeType = 'text/plain;charset=utf-8'
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function validateBackupPayload(
  raw: unknown
): { valid: true; data: AppData } | { valid: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Backup must be a JSON object.' };
  }

  const candidate = raw as Record<string, unknown>;
  const settings = candidate.settings as Record<string, unknown> | null;
  if (
    !Array.isArray(candidate.customers) ||
    !Array.isArray(candidate.transactions) ||
    typeof candidate.version !== 'number' ||
    typeof candidate.updatedAt !== 'string' ||
    !settings ||
    typeof settings.shopName !== 'string' ||
    typeof settings.isPro !== 'boolean' ||
    (settings.defaultLanguage !== 'english' && settings.defaultLanguage !== 'hinglish')
  ) {
    return { valid: false, error: 'Backup file is missing required HisaabClear data.' };
  }

  const customersAreValid = candidate.customers.every(
    (value) =>
      !!value &&
      typeof value === 'object' &&
      typeof (value as Customer).id === 'string' &&
      typeof (value as Customer).name === 'string' &&
      typeof (value as Customer).phone === 'string' &&
      typeof (value as Customer).createdAt === 'string'
  );
  const transactionsAreValid = candidate.transactions.every(
    (value) =>
      !!value &&
      typeof value === 'object' &&
      typeof (value as Transaction).id === 'string' &&
      typeof (value as Transaction).customerId === 'string' &&
      ((value as Transaction).type === 'udhaar' || (value as Transaction).type === 'jama') &&
      typeof (value as Transaction).amount === 'number' &&
      typeof (value as Transaction).note === 'string' &&
      typeof (value as Transaction).date === 'string' &&
      typeof (value as Transaction).createdAt === 'string'
  );

  if (!customersAreValid || !transactionsAreValid) {
    return { valid: false, error: 'Backup contains invalid customer or transaction records.' };
  }

  return { valid: true, data: raw as AppData };
}

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}
