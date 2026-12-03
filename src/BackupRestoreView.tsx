import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  RotateCcw,
  Upload,
} from 'lucide-react';
import type { AppData, CustomerMetrics } from '../types';
import {
  buildCustomersSummaryCSV,
  formatFullDate,
  getTodayISO,
  triggerFileDownload,
  validateBackupPayload,
} from '../utils/formatters';

interface BackupRestoreViewProps {
  data: AppData;
  customerMetrics: CustomerMetrics[];
  onImportReplace: (imported: AppData) => void;
  onImportMerge: (imported: AppData) => void;
  onResetSampleData: () => void;
  onUpdateShopName: (name: string) => void;
  onGoPro: () => void;
  onNotify: (message: string) => void;
}

export function BackupRestoreView({
  data,
  customerMetrics,
  onImportReplace,
  onImportMerge,
  onResetSampleData,
  onUpdateShopName,
  onGoPro,
  onNotify,
}: BackupRestoreViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = useState<AppData | null>(null);
  const [importError, setImportError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleExportJSON = () => {
    const filename = `hisaabclear-backup-${getTodayISO()}.json`;
    const jsonContent = JSON.stringify(data, null, 2);
    triggerFileDownload(jsonContent, filename, 'application/json');
    onNotify(`Exported backup to ${filename}`);
  };

  const handleExportCSV = () => {
    if (!data.settings.isPro) {
      onGoPro();
      return;
    }
    const filename = `hisaabclear-summary-${getTodayISO()}.csv`;
    const csv = buildCustomersSummaryCSV(customerMetrics);
    triggerFileDownload(csv, filename, 'text/csv;charset=utf-8;');
    onNotify(`Downloaded ${filename}`);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    setPendingImport(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const validation = validateBackupPayload(parsed);
        if (!validation.valid || !validation.data) {
          setImportError(validation.error ?? 'Invalid backup file format.');
          return;
        }
        setPendingImport(validation.data);
      } catch {
        setImportError('Could not read JSON file. Please select a valid HisaabClear backup (.json).');
      }
    };
    reader.onerror = () => {
      setImportError('Failed to read the selected file.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const lastSavedText = data.updatedAt
    ? formatFullDate(data.updatedAt.slice(0, 10))
    : formatFullDate(getTodayISO());

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F241D]">
            Backup &amp; Restore
          </h1>
          <p className="mt-1 text-sm text-[#526B62]">
            All records save automatically in this browser. Export a JSON copy anytime to keep your ledger safe or move to another device.
          </p>
        </div>
        <p className="text-xs text-[#526B62] tabular-nums whitespace-nowrap">
          {data.customers.length} customers · {data.transactions.length} entries · Saved {lastSavedText}
        </p>
      </div>

      {/* Main Export & Import Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Export Card */}
        <section className="bg-white border border-[#DCE8E1] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-[#0F241D]">Export JSON Backup</h2>
            <p className="mt-1.5 text-sm text-[#526B62]">
              Download all customers, Udhaar credit entries, Jama payments, and shop details as a portable JSON file.
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-[#EAF2ED] flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleExportJSON}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#0B2E22] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Download JSON Backup
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DCE8E1] text-[#0F3D2E] hover:bg-[#F7FBF8] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
              {data.settings.isPro ? 'Export Summary CSV' : 'Summary CSV (Pro)'}
            </button>
          </div>
        </section>

        {/* Import Card */}
        <section className="bg-white border border-[#DCE8E1] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-[#0F241D]">Import JSON Backup</h2>
            <p className="mt-1.5 text-sm text-[#526B62]">
              Restore a previously exported HisaabClear backup file. You can replace existing data or merge new records safely.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />

            {importError ? (
              <p className="mt-3 text-xs font-medium text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2.5">
                {importError}
              </p>
            ) : null}

            {pendingImport ? (
              <div className="mt-4 p-4 rounded-xl bg-[#F7FBF8] border border-[#DCE8E1] space-y-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" aria-hidden="true" />
                  <div className="text-xs text-[#0F241D]">
                    <p className="font-semibold">Valid backup file ready to restore</p>
                    <p className="mt-0.5 text-[#526B62] tabular-nums">
                      Found {pendingImport.customers.length} customers and{' '}
                      {pendingImport.transactions.length} ledger transactions.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onImportReplace(pendingImport);
                      setPendingImport(null);
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0F3D2E] hover:bg-[#0B2E22] text-white text-xs font-semibold"
                  >
                    Replace Current Data
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onImportMerge(pendingImport);
                      setPendingImport(null);
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl border border-[#0F3D2E] text-[#0F3D2E] hover:bg-[#ECF6F0] text-xs font-semibold"
                  >
                    Merge Records
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingImport(null)}
                    className="min-h-[40px] px-3 py-2 text-xs font-medium text-[#526B62] hover:text-[#0F241D]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <div className="mt-5 pt-4 border-t border-[#EAF2ED]">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-[#0F3D2E] text-[#0F3D2E] hover:bg-[#ECF6F0] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              Choose Backup File (.json)
            </button>
          </div>
        </section>
      </div>

      {/* Shop Identity & Sample Data Reset */}
      <section className="bg-white border border-[#DCE8E1] rounded-2xl divide-y divide-[#DCE8E1]">
        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="max-w-lg">
            <h2 className="text-base font-bold text-[#0F241D]">Shop / Business Name</h2>
            <p className="mt-1 text-xs text-[#526B62]">
              Shown automatically inside your 1-Tap Hisaab reminder messages.
            </p>
          </div>
          <input
            type="text"
            aria-label="Shop or business name"
            value={data.settings.shopName}
            onChange={(e) => onUpdateShopName(e.target.value)}
            placeholder="e.g., Shree Ganesh Kirana Store"
            className="w-full sm:w-80 min-h-[44px] px-3.5 py-2 text-sm bg-[#F7FBF8] border border-[#DCE8E1] rounded-xl text-[#0F241D] focus:bg-white focus:border-[#0F3D2E] focus:outline-none"
          />
        </div>

        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#0F241D]">Sample Demo Data</h2>
            <p className="mt-1 text-xs text-[#526B62]">
              Restore the 6 preloaded sample customers and today&apos;s Jama payments for quick testing.
            </p>
          </div>

          {confirmReset ? (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onResetSampleData();
                  setConfirmReset(false);
                }}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-semibold"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#DCE8E1] text-xs font-medium text-[#526B62]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-[#DCE8E1] text-xs font-semibold text-[#0F241D] hover:bg-[#F7FBF8] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Restore Sample Customers
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
