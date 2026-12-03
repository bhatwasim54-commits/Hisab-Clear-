import { AppDataPayload, CustomerItem, TransactionItem } from "../types";

export function generateId(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

export function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export interface CustomerMetrics {
  totalUdhaar: number;
  totalJama: number;
  netBalance: number;
}

export interface RunningBalanceTransaction extends TransactionItem {
  runningBalance: number;
}

export interface DashboardSummary {
  totalCustomers: number;
  totalReceivable: number;
  totalPayable: number;
  netBalance: number;
}

export function computeCustomerMetrics(
  transactions: TransactionItem[] = []
): CustomerMetrics {
  let totalUdhaar = 0;
  let totalJama = 0;

  for (const txn of transactions) {
    const amt = Number(txn.amount) || 0;
    if (txn.type === "udhaar") {
      totalUdhaar += amt;
    } else if (txn.type === "jama") {
      totalJama += amt;
    }
  }

  return {
    totalUdhaar,
    totalJama,
    netBalance: totalUdhaar - totalJama,
  };
}

export function getCustomerTransactionsWithRunningBalance(
  transactions: TransactionItem[] = []
): RunningBalanceTransaction[] {
  const sorted = [...transactions].sort((a, b) => {
    const da = `${a.date || ""} ${a.createdAt || ""}`;
    const db = `${b.date || ""} ${b.createdAt || ""}`;
    return da.localeCompare(db);
  });

  let balance = 0;
  return sorted.map((txn) => {
    const amt = Number(txn.amount) || 0;
    balance += txn.type === "udhaar" ? amt : -amt;
    return {
      ...txn,
      runningBalance: balance,
    };
  });
}

export function computeDashboardSummary(
  customers: CustomerItem[] = []
): DashboardSummary {
  let totalReceivable = 0;
  let totalPayable = 0;

  for (const customer of customers) {
    const { netBalance } = computeCustomerMetrics(customer.transactions || []);
    if (netBalance > 0) {
      totalReceivable += netBalance;
    } else if (netBalance < 0) {
      totalPayable += Math.abs(netBalance);
    }
  }

  return {
    totalCustomers: customers.length,
    totalReceivable,
    totalPayable,
    netBalance: totalReceivable - totalPayable,
  };
}

export function buildCustomerStatementCSV(customer: CustomerItem): string {
  const rows = getCustomerTransactionsWithRunningBalance(
    customer.transactions || []
  );
  const lines = [
    ["Date", "Type", "Note", "Udhaar", "Jama", "Balance"].join(","),
  ];

  for (const row of rows) {
    const udhaar = row.type === "udhaar" ? row.amount : 0;
    const jama = row.type === "jama" ? row.amount : 0;
    const safeNote = `"${String(row.note || "").replace(/"/g, '""')}"`;
    lines.push(
      [row.date, row.type.toUpperCase(), safeNote, udhaar, jama, row.runningBalance].join(
        ","
      )
    );
  }

  return lines.join("\n");
}

export function triggerFileDownload(
  content: string,
  filename: string,
  mimeType = "text/plain;charset=utf-8"
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function validateBackupPayload(raw: unknown): raw is AppDataPayload {
  if (!raw || typeof raw !== "object") return false;
  const candidate = raw as Record<string, unknown>;
  return Array.isArray(candidate.customers);
}
