import { useEffect, useState } from 'react';
import { Check, Copy, Share2, Trash2, X } from 'lucide-react';
import type {
  Customer,
  CustomerMetrics,
  MessageLanguage,
  PaymentMode,
  TransactionType,
} from '../types';
import {
  formatINR,
  generateHisaabMessage,
  getTodayISO,
} from '../utils/formatters';
import { FREE_CUSTOMER_LIMIT } from '../data/sampleData';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

function ModalShell({ title, subtitle, onClose, children }: ModalShellProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F241D]/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-[#DCE8E1] shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <div className="w-10 h-1 rounded-full bg-[#DCE8E1]" aria-hidden="true" />
        </div>
        <div className="px-5 py-4 border-b border-[#DCE8E1] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[#0F241D]">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 text-xs text-[#526B62] truncate">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[40px] min-w-[40px] -mr-2 -mt-1 flex items-center justify-center rounded-xl text-[#526B62] hover:text-[#0F241D] hover:bg-[#F2F7F4]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Add Customer Modal                                                         */
/* -------------------------------------------------------------------------- */

interface AddCustomerModalProps {
  currentCustomerCount: number;
  isPro: boolean;
  onClose: () => void;
  onSave: (payload: {
    name: string;
    phone: string;
    openingBalance: number;
    businessNote: string;
  }) => void;
  onGoPro: () => void;
}

export function AddCustomerModal({
  currentCustomerCount,
  isPro,
  onClose,
  onSave,
  onGoPro,
}: AddCustomerModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [openingBalance, setOpeningBalance] = useState('');
  const [businessNote, setBusinessNote] = useState('');
  const [error, setError] = useState('');

  const limitReached = !isPro && currentCustomerCount >= FREE_CUSTOMER_LIMIT;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (limitReached) return;
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter the customer name.');
      return;
    }

    const parsedOpening = openingBalance.trim() === '' ? 0 : Number(openingBalance);
    if (Number.isNaN(parsedOpening) || parsedOpening < 0) {
      setError('Opening balance must be zero or a positive amount.');
      return;
    }

    onSave({
      name: trimmedName,
      phone: phone.trim(),
      openingBalance: Math.round(parsedOpening * 100) / 100,
      businessNote: businessNote.trim(),
    });
  };

  return (
    <ModalShell
      title="Add New Customer"
      subtitle="Create a customer khata with optional opening Udhaar balance"
      onClose={onClose}
    >
      {limitReached ? (
        <div className="space-y-4">
          <p className="text-sm text-[#0F241D]">
            You have reached the Free plan limit of {FREE_CUSTOMER_LIMIT} customers. Upgrade to HisaabClear Pro for unlimited customers, an ad-free workspace, and CSV statements.
          </p>
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#DCE8E1] text-sm font-medium text-[#526B62]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoPro();
              }}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0F3D2E] text-white text-sm font-semibold hover:bg-[#0B2E22]"
            >
              View Pro Plan
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error ? (
            <p className="text-xs font-medium text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          ) : null}

          <div>
            <label htmlFor="cust-name" className="block text-xs font-semibold text-[#0F241D] mb-1.5">
              Customer Name *
            </label>
            <input
              id="cust-name"
              type="text"
              autoFocus
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Suresh Gupta"
              className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#F7FBF8] border border-[#DCE8E1] rounded-xl text-[#0F241D] placeholder:text-[#6D857C] focus:bg-white focus:border-[#0F3D2E] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="cust-phone" className="block text-xs font-semibold text-[#0F241D] mb-1.5">
              Phone Number
            </label>
            <input
              id="cust-phone"
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g., 98765 43210"
              className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#F7FBF8] border border-[#DCE8E1] rounded-xl text-[#0F241D] placeholder:text-[#6D857C] tabular-nums focus:bg-white focus:border-[#0F3D2E] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cust-opening"
              className="block text-xs font-semibold text-[#0F241D] mb-1.5"
            >
              Opening Balance (₹) <span className="font-normal text-[#526B62]">· Optional</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#526B62]">
                ₹
              </span>
              <input
                id="cust-opening"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={openingBalance}
                onChange={(e) => {
                  setOpeningBalance(e.target.value);
                  if (error) setError('');
                }}
                placeholder="0"
                className="w-full min-h-[44px] pl-8 pr-3.5 py-2.5 text-sm bg-[#F7FBF8] border border-[#DCE8E1] rounded-xl text-[#0F241D] placeholder:text-[#6D857C] tabular-nums focus:bg-white focus:border-[#0F3D2E] focus:outline-none"
              />
            </div>
            <p className="mt-1 text-[11px] text-[#526B62]">
              If entered, this amount is recorded as an opening Udhaar balance.
            </p>
          </div>

          <div>
            <label htmlFor="cust-note" className="block text-xs font-semibold text-[#0F241D] mb-1.5">
              Business / Reference Note <span className="font-normal text-[#526B62]">· Optional</span>
            </label>
            <input
              id="cust-note"
              type="text"
              value={businessNote}
              onChange={(e) => setBusinessNote(e.target.value)}
              placeholder="e.g., Monthly groceries, Sector 14"
              className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#F7FBF8] border border-[#DCE8E1] rounded-xl text-[#0F241D] placeholder:text-[#6D857C] focus:bg-white focus:border-[#0F3D2E] focus:outline-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#DCE8E1] text-sm font-medium text-[#526B62] hover:text-[#0F241D] hover:bg-[#F7FBF8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0F3D2E] hover:bg-[#0B2E22] text-white text-sm font-semibold transition-colors"
            >
              Save Customer
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Edit Customer Modal                                                        */
/* -------------------------------------------------------------------------- */

interface EditCustomerModalProps {
  customer: Customer;
  onClose: () => void;
  onUpdate: (payload: { id: string; name: string; phone: string; businessNote: string }) => void;
  onDelete: (customerId: string) => void;
}

export function EditCustomerModal({
  customer,
  onClose,
  onUpdate,
  onDelete,
}: EditCustomerModalProps) {
  const [name, setName] = useState(customer.name);
  const [phone, setPhone] = useState(customer.phone);
  const [businessNote, setBusinessNote] = useState(customer.businessNote ?? '');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Customer name cannot be empty.');
      return;
    }
    onUpdate({
      id: customer.id,
      name: name.trim(),
      phone: phone.trim(),
      businessNote: businessNote.trim(),
    });
  };

  return (
    <ModalShell title="Edit Customer Details" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error ? (
          <p className="text-xs font-medium text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2.5">
            {error}
          </p>
        ) : null}

        <div>
          <label htmlFor="edit-name" className="block text-xs font-semibold text-[#0F241D] mb-1.5">
            Customer Name *
          </label>
          <input
            id="edit-name"
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#F7FBF8] border border-[#DCE8E1] rounded-xl text-[#0F241D] focus:bg-white focus:border-[#0F3D2E] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="edit-phone" className="block text-xs font-semibold text-[#0F241D] mb-1.5">
            Phone Number
          </label>
          <input
            id="edit-phone"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#F7FBF8] border border-[#DCE8E1] rounded-xl text-[#0F241D] tabular-nums focus:bg-white focus:border-[#0F3D2E] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="edit-note" className="block text-xs font-semibold text-[#0F241D] mb-1.5">
            Business / Reference Note
          </label>
          <input
            id="edit-note"
            type="text"
            value={businessNote}
            onChange={(e) => setBusinessNote(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#F7FBF8] border border-[#DCE8E1] rounded-xl text-[#0F241D] focus:bg-white focus:border-[#0F3D2E] focus:outline-none"
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#DCE8E1] text-sm font-medium text-[#526B62]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0F3D2E] hover:bg-[#0B2E22] text-white text-sm font-semibold"
          >
            Save Changes
          </button>
        </div>

        {/* Inline Danger Zone */}
        <div className="pt-4 mt-4 border-t border-[#DCE8E1]">
          {confirmDelete ? (
            <div className="space-y-2.5">
              <p className="text-xs text-[#DC2626] font-medium">
                Delete {customer.name} and all their ledger transactions? This cannot be undone unless you have a JSON backup.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onDelete(customer.id)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#DC2626] text-white text-xs font-semibold hover:bg-[#B91C1C]"
                >
                  Yes, Delete Customer
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-[#DCE8E1] text-xs font-medium text-[#526B62]"
                >
                  Keep Customer
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626] hover:underline py-1"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Delete customer and ledger history
            </button>
          )}
        </div>
      </form>
    </ModalShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Add Transaction Modal (Udhaar / Jama)                                      */
/* -------------------------------------------------------------------------- */

interface AddTransactionModalProps {
  customerName: string;
  currentPending: number;
  type: TransactionType;
  onClose: () => void;
  onSave: (payload: {
    type: TransactionType;
    amount: number;
    note: string;
    paymentMode?: PaymentMode;
    date: string;
  }) => void;
}

export function AddTransactionModal({
  customerName,
  currentPending,
  type,
  onClose,
  onSave,
}: AddTransactionModalProps) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [date, setDate] = useState(getTodayISO());
  const [error, setError] = useState('');

  const isUdhaar = type === 'udhaar';
  const paymentModes: PaymentMode[] = ['Cash', 'UPI', 'Bank'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Enter a valid amount greater than ₹0.');
      return;
    }

    onSave({
      type,
      amount: Math.round(parsedAmount * 100) / 100,
      note: note.trim(),
      paymentMode: isUdhaar ? undefined : paymentMode,
      date: date || getTodayISO(),
    });
  };

  return (
    <ModalShell
      title={isUdhaar ? 'Give Credit (Udhaar)' : 'Payment Received (Jama)'}
      subtitle={customerName}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error ? (
          <p className="text-xs font-medium text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2.5">
            {error}
          </p>
        ) : null}

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="tx-amount" className="text-xs font-semibold text-[#0F241D]">
              Amount (₹) *
            </label>
            {!isUdhaar && currentPending > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setAmount(String(currentPending));
                  if (error) setError('');
                }}
                className="text-xs font-semibold text-[#16A34A] hover:underline tabular-nums"
              >
                Fill full due ({formatINR(currentPending)})
              </button>
            ) : null}
          </div>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[#526B62]">
              ₹
            </span>
            <input
              id="tx-amount"
              type="number"
              inputMode="decimal"
              autoFocus
              required
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (error) setError('');
              }}
              placeholder="0"
              className="w-full min-h-[48px] pl-9 pr-4 py-2.5 text-lg font-bold bg-[#F7FBF8] border border-[#DCE8E1] rounded-xl text-[#0F241D] tabular-nums focus:bg-white focus:border-[#0F3D2E] focus:outline-none"
            />
          </div>
        </div>

        {!isUdhaar ? (
          <div>
            <span className="block text-xs font-semibold text-[#0F241D] mb-1.5">
              Payment Mode
            </span>
            <div
              role="radiogroup"
              aria-label="Payment Mode"
              className="grid grid-cols-3 gap-2 p-1 bg-[#F2F7F4] rounded-xl"
            >
              {paymentModes.map((mode) => {
                const active = paymentMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setPaymentMode(mode)}
                    className={`min-h-[40px] rounded-lg text-xs font-semibold transition-all ${
                      active
                        ? 'bg-white text-[#0F3D2E] shadow-xs'
                        : 'text-[#526B62] hover:text-[#0F241D]'
                    }`}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div>
          <label htmlFor="tx-note" className="block text-xs font-semibold text-[#0F241D] mb-1.5">
            {isUdhaar ? 'Item / Bill Note' : 'Payment Note'}
            <span className="font-normal text-[#526B62]"> · Optional</span>
          </label>
          <input
            id="tx-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={
              isUdhaar
                ? 'e.g., 10kg Rice, Cooking Oil, Bill #104'
                : 'e.g., Part payment via GPay'
            }
            className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#F7FBF8] border border-[#DCE8E1] rounded-xl text-[#0F241D] placeholder:text-[#6D857C] focus:bg-white focus:border-[#0F3D2E] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="tx-date" className="block text-xs font-semibold text-[#0F241D] mb-1.5">
            Date
          </label>
          <input
            id="tx-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#F7FBF8] border border-[#DCE8E1] rounded-xl text-[#0F241D] tabular-nums focus:bg-white focus:border-[#0F3D2E] focus:outline-none"
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#DCE8E1] text-sm font-medium text-[#526B62]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className={`min-h-[44px] px-5 py-2 rounded-xl text-white text-sm font-semibold transition-colors ${
              isUdhaar
                ? 'bg-[#D97706] hover:bg-[#B45309]'
                : 'bg-[#16A34A] hover:bg-[#15803D]'
            }`}
          >
            {isUdhaar ? 'Save Udhaar Entry' : 'Save Jama Entry'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* -------------------------------------------------------------------------- */
/* One-Tap Send Hisaab Share Modal                                            */
/* -------------------------------------------------------------------------- */

interface ShareHisaabModalProps {
  metrics: CustomerMetrics;
  shopName: string;
  defaultLanguage: MessageLanguage;
  onUpdateShopName: (name: string) => void;
  onUpdateLanguage: (lang: MessageLanguage) => void;
  onClose: () => void;
  onNotify: (message: string) => void;
}

export function ShareHisaabModal({
  metrics,
  shopName,
  defaultLanguage,
  onUpdateShopName,
  onUpdateLanguage,
  onClose,
  onNotify,
}: ShareHisaabModalProps) {
  const [language, setLanguage] = useState<MessageLanguage>(defaultLanguage);
  const [localShopName, setLocalShopName] = useState(shopName);
  const [copied, setCopied] = useState(false);

  const todayISO = getTodayISO();

  const formattedMessage = generateHisaabMessage({
    customerName: metrics.customer.name,
    shopName: localShopName,
    totalGiven: metrics.totalGiven,
    totalPaid: metrics.totalPaid,
    netPending: metrics.netPending,
    dateISO: todayISO,
    language,
  });

  const handleLanguageChange = (next: MessageLanguage) => {
    setLanguage(next);
    onUpdateLanguage(next);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopied(true);
      onNotify('Hisaab message copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy via textarea
      const textarea = document.createElement('textarea');
      textarea.value = formattedMessage;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      onNotify('Hisaab message copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `Hisaab Summary - ${metrics.customer.name}`,
          text: formattedMessage,
        });
        onNotify('Hisaab summary shared');
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }
    await handleCopy();
    onNotify('Copied for sharing — paste directly into WhatsApp or SMS');
  };

  const cleanDigits = metrics.customer.phone.replace(/\D/g, '');
  const whatsappNumber =
    cleanDigits.length === 10
      ? `91${cleanDigits}`
      : cleanDigits.length >= 11
        ? cleanDigits
        : '';
  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(formattedMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(formattedMessage)}`;

  return (
    <ModalShell
      title="Send Hisaab (1-Tap)"
      subtitle={`Polite balance summary for ${metrics.customer.name}`}
      onClose={onClose}
    >
      <div className="space-y-4">
        {/* Language Toggle & Shop Name */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <span className="block text-xs font-semibold text-[#0F241D] mb-1.5">
              Message Language
            </span>
            <div className="grid grid-cols-2 p-1 bg-[#F2F7F4] rounded-xl">
              <button
                type="button"
                onClick={() => handleLanguageChange('english')}
                className={`min-h-[38px] text-xs font-semibold rounded-lg transition-all ${
                  language === 'english'
                    ? 'bg-white text-[#0F3D2E] shadow-xs'
                    : 'text-[#526B62] hover:text-[#0F241D]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange('hinglish')}
                className={`min-h-[38px] text-xs font-semibold rounded-lg transition-all ${
                  language === 'hinglish'
                    ? 'bg-white text-[#0F3D2E] shadow-xs'
                    : 'text-[#526B62] hover:text-[#0F241D]'
                }`}
              >
                Hinglish
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="share-shop-name"
              className="block text-xs font-semibold text-[#0F241D] mb-1.5"
            >
              Your Shop Name
            </label>
            <input
              id="share-shop-name"
              type="text"
              value={localShopName}
              onChange={(e) => {
                setLocalShopName(e.target.value);
                onUpdateShopName(e.target.value);
              }}
              placeholder="Your Shop Name"
              className="w-full min-h-[42px] px-3 py-2 text-xs font-medium bg-[#F7FBF8] border border-[#DCE8E1] rounded-xl text-[#0F241D] focus:bg-white focus:border-[#0F3D2E] focus:outline-none"
            />
          </div>
        </div>

        {/* Message Preview */}
        <div>
          <span className="block text-xs font-semibold text-[#526B62] mb-1.5">
            Ready-to-Send Summary Preview
          </span>
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#0F241D] bg-[#F7FBF8] border border-[#DCE8E1] rounded-xl p-4 tabular-nums">
            {formattedMessage}
          </pre>
        </div>

        {/* Primary Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl border border-[#0F3D2E] text-[#0F3D2E] hover:bg-[#ECF6F0] text-sm font-semibold transition-colors whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy Message</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#0B2E22] text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
            <span>Share</span>
          </button>
        </div>

        <div className="text-center pt-1">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center text-xs font-semibold text-[#16A34A] hover:underline py-1"
          >
            Open directly in WhatsApp
          </a>
        </div>
      </div>
    </ModalShell>
  );
}
