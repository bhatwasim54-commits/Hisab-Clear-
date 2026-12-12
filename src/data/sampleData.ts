import type { AppData } from '../types';

export const STORAGE_KEY = 'hisaabclear_app_data_v1';
export const FREE_CUSTOMER_LIMIT = 50;

export function createSampleAppData(): AppData {
  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  const customers = [
    {
      id: 'cust_sample_1',
      name: 'Aamir Bhat',
      phone: '9103374299',
      businessNote: 'Grocery account',
      createdAt: now,
    },
    {
      id: 'cust_sample_2',
      name: 'Nadia Khan',
      phone: '9876543210',
      createdAt: now,
    },
  ];

  return {
    version: 1,
    updatedAt: now,
    settings: {
      shopName: 'HisaabClear Ledger',
      isPro: false,
      defaultLanguage: 'english',
    },
    customers,
    transactions: [
      {
        id: 'tx_sample_1',
        customerId: customers[0].id,
        type: 'udhaar',
        amount: 1200,
        note: 'Opening Udhaar',
        date: today,
        createdAt: now,
      },
      {
        id: 'tx_sample_2',
        customerId: customers[0].id,
        type: 'jama',
        amount: 500,
        note: 'Cash Jama',
        paymentMode: 'Cash',
        date: today,
        createdAt: now,
      },
      {
        id: 'tx_sample_3',
        customerId: customers[1].id,
        type: 'udhaar',
        amount: 850,
        note: 'Household items',
        date: today,
        createdAt: now,
      },
    ],
  };
}
