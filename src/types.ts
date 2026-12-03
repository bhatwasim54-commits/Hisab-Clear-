export type TransactionType = 'udhaar' | 'jama';

export type PaymentMode = 'Cash' | 'UPI' | 'Bank';

export type AppView = 'ledger' | 'backup' | 'pro';

export type CustomerFilter = 'all' | 'pending' | 'settled';

export type CustomerSort = 'pending_desc' | 'recent' | 'name_asc';

export type MessageLanguage = 'english' | 'hinglish';

export interface Transaction {
  id: string;
  customerId: string;
  type: TransactionType;
  amount: number;
  note: string;
  paymentMode?: PaymentMode;
  date: string; // YYYY-MM-DD
  createdAt: string; // ISO string for tie-breaking order
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  businessNote?: string;
  createdAt: string;
}

export interface ShopSettings {
  shopName: string;
  isPro: boolean;
  defaultLanguage: MessageLanguage;
}

export interface AppData {
  version: number;
  updatedAt: string;
  settings: ShopSettings;
  customers: Customer[];
  transactions: Transaction[];
}

export interface CustomerMetrics {
  customer: Customer;
  totalGiven: number;
  totalPaid: number;
  netPending: number; // totalGiven - totalPaid (positive = customer owes shopkeeper)
  transactionCount: number;
  lastTransactionDate: string | null;
}

export interface DashboardSummary {
  totalPendingToReceive: number;
  totalReceivedToday: number;
  totalCustomers: number;
  pendingCustomersCount: number;
  settledCustomersCount: number;
  todayPaymentsCount: number;
}

export interface TransactionWithBalance extends Transaction {
  runningBalance: number;
}
