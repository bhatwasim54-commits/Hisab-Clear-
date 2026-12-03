export const STORAGE_KEY = "hisaabclear_app_data_v1";

export interface TransactionItem {
  id: string;
  type: "udhaar" | "jama";
  amount: number;
  note?: string;
  date: string;
  createdAt: string;
}

export interface CustomerItem {
  id: string;
  name: string;
  phone?: string;
  transactions: TransactionItem[];
  updatedAt: string;
}

export interface AppDataPayload {
  customers: CustomerItem[];
  isPro?: boolean;
  shopName?: string;
}

export function createSampleAppData(): AppDataPayload {
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  return {
    shopName: "HisaabClear Ledger",
    isPro: false,
    customers: [
      {
        id: "cust_sample_1",
        name: "Aamir Bhat",
        phone: "9103374299",
        updatedAt: now,
        transactions: [
          {
            id: "txn_sample_1",
            type: "udhaar",
            amount: 1200,
            note: "Opening udhaar",
            date: today,
            createdAt: now,
          },
          {
            id: "txn_sample_2",
            type: "jama",
            amount: 500,
            note: "Cash jama",
            date: today,
            createdAt: now,
          },
        ],
      },
    ],
  };
}
