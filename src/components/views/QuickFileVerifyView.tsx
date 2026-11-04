import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  Building2, 
  User, 
  Phone, 
  MapPin, 
  Layers, 
  Banknote, 
  QrCode,
  FileCheck2,
  Calendar,
  Printer
} from 'lucide-react';
import { InstallmentFile, CashFile, UserSession } from '../../types';
import { formatPKR } from '../../services/storageService';

interface QuickFileVerifyViewProps {
  currentUser: UserSession;
  installmentFiles: InstallmentFile[];
  cashFiles: CashFile[];
  onSelectInstallmentFile: (file: InstallmentFile) => void;
  onSelectCashFile: (file: CashFile) => void;
  onStartTransferWithFile: (file: InstallmentFile | CashFile, type: 'Installment' | 'Cash') => void;
  onPrintLedger?: (file: InstallmentFile) => void;
}

export const QuickFileVerifyView: React.FC<QuickFileVerifyViewProps> = ({
  currentUser,
  installmentFiles,
  cashFiles,
  onSelectInstallmentFile,
  onSelectCashFile,
  onStartTransferWithFile,
  onPrintLedger,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMatch, setSelectedMatch] = useState<{
    file: InstallmentFile | CashFile;
    type: 'Installment' | 'Cash';
  } | null>(() => {
    if (installmentFiles.length > 0) {
      return { file: installmentFiles[0], type: 'Installment' };
    }
    return null;
  });

  const query = searchQuery.trim().toLowerCase();

  const matchingInstallment = query
    ? installmentFiles.filter(
        (f) =>
          f.fileNo.toLowerCase().includes(query) ||
          f.membershipNo?.toLowerCase().includes(query) ||
          f.currentOwner.cnic.toLowerCase().includes(query) ||
          f.currentOwner.fullName.toLowerCase().includes(query) ||
          f.currentOwner.phone.toLowerCase().includes(query)
      )
    : installmentFiles.slice(0, 4);

  const matchingCash = query
    ? cashFiles.filter(
        (f) =>
          f.fileNo.toLowerCase().includes(query) ||
          f.currentOwner.cnic.toLowerCase().includes(query) ||
          f.currentOwner.fullName.toLowerCase().includes(query) ||
          f.mozajat.toLowerCase().includes(query) ||
          f.site.toLowerCase().includes(query) ||
          f.currentOwner.phone.toLowerCase().includes(query)
      )
    : cashFiles.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 text-white rounded-2xl p-6 border border-slate-800 shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center shadow-md">
              <ShieldCheck className="w-5 h-5 text-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              WECHS Multan Phase III • Counter Verification Station
            </span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white">
            Quick File &amp; Title Verification
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Verify buyer and seller credentials, plot authenticity, quota category (Wapda, Mapco, Govt, General Public), plot sizes (A20, B10, C7, D5) or Cash file sites (Khanewal, Mattital, Bosan Roads) before executing transfer deeds.
          </p>

          {/* Quick Search Bar */}
          <div className="mt-5 relative max-w-xl">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter File No (e.g. WPD-A20-0104), CNIC, or Owner Name..."
              className="w-full pl-12 pr-28 py-3.5 bg-slate-900/90 border border-slate-700 rounded-xl text-white text-sm placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-transparent shadow-inner"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-1 text-[11px] font-bold text-slate-400 hover:text-white bg-slate-800 rounded-md transition"
              >
                Clear
              </button>
            )}
          </div>

          {/* Preset Example Tags */}
          <div className="mt-3 flex items-center gap-2 flex-wrap text-xs">
            <span className="text-slate-400 text-[11px]">Quick Tests:</span>
            {installmentFiles.slice(0, 3).map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  setSearchQuery(f.fileNo);
                  setSelectedMatch({ file: f, type: 'Installment' });
                }}
                className="px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700 text-emerald-300 font-mono text-[10px] border border-slate-700 transition"
              >
                {f.fileNo} ({f.category})
              </button>
            ))}
            {cashFiles.slice(0, 2).map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  setSearchQuery(f.fileNo);
                  setSelectedMatch({ file: f, type: 'Cash' });
                }}
                className="px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700 text-teal-300 font-mono text-[10px] border border-slate-700 transition"
              >
                {f.fileNo} ({f.site.split(' ')[0]})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid: Search Results (Left) + Verification Certificate Card (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: List of Results */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Matching Registered Files ({matchingInstallment.length + matchingCash.length})
              </h3>
              <span className="text-[11px] text-slate-500 font-medium">Select file to inspect</span>
            </div>

            <div className="mt-3 space-y-2 max-h-[580px] overflow-y-auto pr-1">
              {/* Installment files */}
              {matchingInstallment.map((file) => {
                const isSelected =
                  selectedMatch?.type === 'Installment' && selectedMatch.file.id === file.id;
                const totalPaid = file.installments.reduce((sum, i) => sum + (i.amountPaid || 0), 0);
                const remaining = file.totalPrice - totalPaid;

                return (
                  <div
                    key={file.id}
                    onClick={() => setSelectedMatch({ file, type: 'Installment' })}
                    className={`p-3 rounded-xl border text-xs cursor-pointer transition ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/70 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="font-mono font-bold text-slate-900">{file.fileNo}</span>
                      </div>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {file.category} • {file.size}
                      </span>
                    </div>

                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-600">
                      <span className="font-semibold text-slate-900">{file.currentOwner.fullName}</span>
                      <span className="font-mono text-slate-400">{file.currentOwner.cnic}</span>
                    </div>

                    <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-100">
                      <span>Total: {formatPKR(file.totalPrice)}</span>
                      <span className={remaining === 0 ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                        {remaining === 0 ? 'Paid in Full' : `Due: ${formatPKR(remaining)}`}
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* Cash files */}
              {matchingCash.map((file) => {
                const isSelected =
                  selectedMatch?.type === 'Cash' && selectedMatch.file.id === file.id;

                return (
                  <div
                    key={file.id}
                    onClick={() => setSelectedMatch({ file, type: 'Cash' })}
                    className={`p-3 rounded-xl border text-xs cursor-pointer transition ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50/70 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Banknote className="w-3.5 h-3.5 text-teal-700" />
                        <span className="font-mono font-bold text-slate-900">{file.fileNo}</span>
                      </div>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-teal-100 text-teal-800">
                        {file.site.split(' ')[0]} • {file.marlas}M
                      </span>
                    </div>

                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-600">
                      <span className="font-semibold text-slate-900">{file.currentOwner.fullName}</span>
                      <span className="font-mono text-slate-400">{file.currentOwner.cnic}</span>
                    </div>

                    <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-100">
                      <span className="truncate">Mauza: {file.mozajat}</span>
                      <span className="font-bold text-teal-700">{formatPKR(file.totalCashPrice)}</span>
                    </div>
                  </div>
                );
              })}

              {matchingInstallment.length === 0 && matchingCash.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-xs">
                  <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                  <p className="font-bold text-slate-700">No Registered Records Found</p>
                  <p className="text-[11px] text-slate-500">Check for typo in File No or CNIC</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Full Verification Certificate */}
        <div className="lg:col-span-7">
          {selectedMatch ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              {/* Certificate Header Banner */}
              <div className="bg-slate-900 text-white p-5 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center font-bold shadow-md">
                    <Building2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                        Official Land Title Certificate
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Verified Valid
                      </span>
                    </div>
                    <h3 className="text-lg font-black tracking-tight text-white">
                      WECHS Multan Phase III Record
                    </h3>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-mono text-slate-400 block">FILE REF NUMBER</span>
                  <span className="text-base font-black font-mono text-emerald-400">
                    {selectedMatch.file.fileNo}
                  </span>
                </div>
              </div>

              {/* Body particulars */}
              <div className="p-6 space-y-6">
                {/* 1. File & Plot Specifications */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                    1. Property / Quota Particulars
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">Category Type</span>
                      <span className="text-xs font-bold text-slate-900">{selectedMatch.type} File</span>
                    </div>
                    {selectedMatch.type === 'Installment' ? (
                      <>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Quota</span>
                          <span className="text-xs font-bold text-emerald-700">
                            {(selectedMatch.file as InstallmentFile).category}
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Plot Size</span>
                          <span className="text-xs font-bold text-slate-900">
                            {(selectedMatch.file as InstallmentFile).size}
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Membership</span>
                          <span className="text-xs font-mono font-bold text-slate-900">
                            {(selectedMatch.file as InstallmentFile).membershipNo}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Site Location</span>
                          <span className="text-xs font-bold text-teal-700">
                            {(selectedMatch.file as CashFile).site}
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Mauza / Mozajat</span>
                          <span className="text-xs font-bold text-slate-900">
                            {(selectedMatch.file as CashFile).mozajat}
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Land Size</span>
                          <span className="text-xs font-bold text-slate-900">
                            {(selectedMatch.file as CashFile).sizeDescription}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* 2. Registered Owner Information */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                    2. Verified Registered Owner
                  </h4>
                  <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-black text-slate-900">
                          {selectedMatch.file.currentOwner.fullName}
                        </div>
                        <div className="text-xs text-slate-500">
                          S/O or D/O: {selectedMatch.file.currentOwner.fatherOrHusbandName}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-xs font-mono font-bold text-emerald-800">
                        {selectedMatch.file.currentOwner.cnic}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 pt-2 border-t border-emerald-100/70">
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{selectedMatch.file.currentOwner.phone}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="truncate">{selectedMatch.file.currentOwner.address}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Financial Status & Transfer Eligibility */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                    3. Financial Clearance &amp; Transfer Eligibility
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {selectedMatch.type === 'Installment' ? (
                      (() => {
                        const file = selectedMatch.file as InstallmentFile;
                        const totalPaid = file.installments.reduce(
                          (sum, i) => sum + (i.amountPaid || 0),
                          0
                        );
                        const balance = file.totalPrice - totalPaid;
                        return (
                          <>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Price</span>
                              <span className="text-xs font-bold text-slate-900">{formatPKR(file.totalPrice)}</span>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Paid</span>
                              <span className="text-xs font-bold text-emerald-700">{formatPKR(totalPaid)}</span>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Outstanding</span>
                              <span className={`text-xs font-bold ${balance === 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
                                {formatPKR(balance)}
                              </span>
                            </div>
                          </>
                        );
                      })()
                    ) : (
                      (() => {
                        const file = selectedMatch.file as CashFile;
                        return (
                          <>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Cash Price</span>
                              <span className="text-xs font-bold text-slate-900">{formatPKR(file.totalCashPrice)}</span>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Intiqal Status</span>
                              <span className="text-xs font-bold text-teal-800">{file.registryIntiqalStatus}</span>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Possession</span>
                              <span className="text-xs font-bold text-slate-900">{file.possessionStatus}</span>
                            </div>
                          </>
                        );
                      })()
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if (selectedMatch.type === 'Installment') {
                          onSelectInstallmentFile(selectedMatch.file as InstallmentFile);
                        } else {
                          onSelectCashFile(selectedMatch.file as CashFile);
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
                    >
                      View Complete File Dossier
                    </button>
                    {selectedMatch.type === 'Installment' && onPrintLedger && (
                      <button
                        onClick={() => onPrintLedger(selectedMatch.file as InstallmentFile)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Ledger</span>
                      </button>
                    )}
                  </div>

                  {/* Primary Transfer Action */}
                  <button
                    onClick={() => onStartTransferWithFile(selectedMatch.file, selectedMatch.type)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-950/20 transition"
                  >
                    <FileCheck2 className="w-4 h-4" />
                    <span>Proceed to Transfer Counter</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">
              <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="font-bold text-slate-700">Select a file from the list to view verification seal</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
