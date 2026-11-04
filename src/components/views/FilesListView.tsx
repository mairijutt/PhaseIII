import React, { useState } from 'react';
import { 
  Layers, 
  Banknote, 
  FileCheck2, 
  Plus, 
  Search, 
  Filter, 
  Download,
  Building2,
  Printer
} from 'lucide-react';
import { 
  InstallmentFile, 
  CashFile, 
  TransferApplication, 
  InstallmentCategory, 
  CashFileSite, 
  PlotSize, 
  UserSession 
} from '../../types';
import { InstallmentFilesList } from '../InstallmentFilesList';
import { CashFilesList } from '../CashFilesList';
import { TransfersList } from '../TransfersList';
import { formatPKR } from '../../services/storageService';

interface FilesListViewProps {
  currentUser: UserSession;
  installmentFiles: InstallmentFile[];
  cashFiles: CashFile[];
  transferApplications: TransferApplication[];
  onSelectInstallmentFile: (file: InstallmentFile) => void;
  onSelectCashFile: (file: CashFile) => void;
  onNewInstallmentFile: () => void;
  onNewCashFile: () => void;
  onRecordInstallmentPayment: (file: InstallmentFile) => void;
  onRecordCashPayment: (file: CashFile) => void;
  onTransferInstallmentFile: (file: InstallmentFile) => void;
  onTransferCashFile: (file: CashFile) => void;
  onPrintInstallmentLedger: (file: InstallmentFile) => void;
  onPrintTransferApp: (app: TransferApplication) => void;
  onStartDirectTransfer: () => void;
  onDeleteInstallmentFile?: (id: string) => void;
  onDeleteCashFile?: (id: string) => void;
}

export type FilesSubTab = 'installment' | 'cash' | 'transfers';

export const FilesListView: React.FC<FilesListViewProps> = ({
  currentUser,
  installmentFiles,
  cashFiles,
  transferApplications,
  onSelectInstallmentFile,
  onSelectCashFile,
  onNewInstallmentFile,
  onNewCashFile,
  onRecordInstallmentPayment,
  onRecordCashPayment,
  onTransferInstallmentFile,
  onTransferCashFile,
  onPrintInstallmentLedger,
  onPrintTransferApp,
  onStartDirectTransfer,
  onDeleteInstallmentFile,
  onDeleteCashFile,
}) => {
  const [subTab, setSubTab] = useState<FilesSubTab>('installment');
  const canAddFiles = currentUser.role === 'super_admin' || currentUser.role === 'admin';

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                WECHS Multan Phase III
              </span>
              <span className="text-xs text-slate-500 font-medium">Master Land &amp; Files Register</span>
            </div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight mt-1">
              Phase III Files Portfolio
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Installment Quota Files (Wapda, Mapco, Govt, General Public) &amp; Cash Road Files (Khanewal, Mattital, Bosan)
            </p>
          </div>

          {/* Action buttons for Super Admin and Admin */}
          <div className="flex items-center gap-2 flex-wrap">
            {canAddFiles && (
              <>
                <button
                  onClick={onNewInstallmentFile}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition"
                  title="Add New Installment File"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Installment File</span>
                </button>
                <button
                  onClick={onNewCashFile}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-600 text-white font-bold text-xs shadow-xs transition"
                  title="Add New Cash File"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Cash File</span>
                </button>
              </>
            )}
            <button
              onClick={onStartDirectTransfer}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition"
            >
              <span>+ Transfer Application</span>
            </button>
          </div>
        </div>

        {/* Sub-tab Navigation */}
        <div className="flex items-center gap-2 mt-5 pt-4 border-t border-slate-100">
          <button
            onClick={() => setSubTab('installment')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              subTab === 'installment'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Installment Files</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                subTab === 'installment'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {installmentFiles.length}
            </span>
          </button>

          <button
            onClick={() => setSubTab('cash')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              subTab === 'cash'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Banknote className="w-4 h-4" />
            <span>Cash Files (Roads &amp; Mozajat)</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                subTab === 'cash'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {cashFiles.length}
            </span>
          </button>

          <button
            onClick={() => setSubTab('transfers')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              subTab === 'transfers'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <FileCheck2 className="w-4 h-4" />
            <span>Executed Transfer Deeds</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                subTab === 'transfers'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {transferApplications.length}
            </span>
          </button>
        </div>
      </div>

      {/* Tab 1: Installment Files Content */}
      {subTab === 'installment' && (
        <InstallmentFilesList
          files={installmentFiles}
          onSelectFile={onSelectInstallmentFile}
          onNewFile={onNewInstallmentFile}
          onPayInstallment={onRecordInstallmentPayment}
          onTransferFile={onTransferInstallmentFile}
          onDeleteFile={onDeleteInstallmentFile || (() => {})}
        />
      )}

      {/* Tab 2: Cash Files Content */}
      {subTab === 'cash' && (
        <CashFilesList
          files={cashFiles}
          onSelectFile={onSelectCashFile}
          onNewFile={onNewCashFile}
          onRecordCashPayment={onRecordCashPayment}
          onTransferFile={onTransferCashFile}
          onDeleteFile={onDeleteCashFile || (() => {})}
        />
      )}

      {/* Tab 3: Executed Deeds Content */}
      {subTab === 'transfers' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  WECHS Multan Phase III Transfer Applications
                </h3>
                <p className="text-xs text-slate-500">
                  Biometric attested applications printed for physical signatures &amp; thumb impressions
                </p>
              </div>
              <button
                onClick={onStartDirectTransfer}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition"
              >
                + Direct Counter Application
              </button>
            </div>

            {transferApplications.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <FileCheck2 className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                <p className="font-bold text-sm text-slate-700">No Transfer Applications Executed Yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  When buyer and seller arrive at the counter, execute the transfer application and print deed.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 font-semibold uppercase tracking-wider">
                      <th className="py-3 px-4">Application No</th>
                      <th className="py-3 px-4">Counter &amp; Date</th>
                      <th className="py-3 px-4">Plot / File</th>
                      <th className="py-3 px-4">Seller (Old Owner)</th>
                      <th className="py-3 px-4">Buyer (New Owner)</th>
                      <th className="py-3 px-4">Transfer Fee</th>
                      <th className="py-3 px-4">Biometric Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transferApplications.map((app) => (
                      <tr key={app.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                          {app.applicationNo}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-800">{app.counterName}</div>
                          <div className="text-[10px] text-slate-400">{app.applicationDate}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-mono font-bold text-emerald-800">
                            {app.installmentFileNo || app.cashFileNo || 'Pending'}
                          </span>
                          <div className="text-[10px] text-slate-500">
                            {app.fileCategoryType} {app.installmentCategory ? `(${app.installmentCategory})` : ''}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900">{app.sellerName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{app.sellerCnic}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-indigo-950">{app.buyerName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{app.buyerCnic}</div>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900">
                          {formatPKR(app.transferFeeAmount)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            Thumbs Affixed
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => onPrintTransferApp(app)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Print Deed</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Historical Mutation Ledger */}
          <TransfersList
            installmentFiles={installmentFiles}
            cashFiles={cashFiles}
            onSelectInstallmentFile={(file) => {
              onSelectInstallmentFile(file);
              setSubTab('installment');
            }}
            onSelectCashFile={(file) => {
              onSelectCashFile(file);
              setSubTab('cash');
            }}
          />
        </div>
      )}
    </div>
  );
};
