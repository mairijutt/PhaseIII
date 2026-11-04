import React, { useState } from 'react';
import { X, Search, ShieldCheck, CheckCircle2, AlertTriangle, QrCode, ArrowRight } from 'lucide-react';
import { InstallmentFile, CashFile } from '../types';
import { formatPKR } from '../services/storageService';

interface QuickVerifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  installmentFiles: InstallmentFile[];
  cashFiles: CashFile[];
  onSelectInstallmentFile: (file: InstallmentFile) => void;
  onSelectCashFile: (file: CashFile) => void;
}

export const QuickVerifyModal: React.FC<QuickVerifyModalProps> = ({
  isOpen,
  onClose,
  installmentFiles,
  cashFiles,
  onSelectInstallmentFile,
  onSelectCashFile,
}) => {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const trimmed = query.trim().toLowerCase();

  const matchingInstallmentFiles = trimmed
    ? installmentFiles.filter(
        (f) =>
          f.fileNo.toLowerCase().includes(trimmed) ||
          f.membershipNo?.toLowerCase().includes(trimmed) ||
          f.currentOwner.cnic.toLowerCase().includes(trimmed) ||
          f.currentOwner.fullName.toLowerCase().includes(trimmed)
      )
    : [];

  const matchingCashFiles = trimmed
    ? cashFiles.filter(
        (f) =>
          f.fileNo.toLowerCase().includes(trimmed) ||
          f.currentOwner.cnic.toLowerCase().includes(trimmed) ||
          f.currentOwner.fullName.toLowerCase().includes(trimmed) ||
          f.mozajat.toLowerCase().includes(trimmed)
      )
    : [];

  const hasMatches = matchingInstallmentFiles.length > 0 || matchingCashFiles.length > 0;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Counter File Verification</h3>
              <p className="text-xs text-slate-400">
                Instant authentication by File Number or Pakistan CNIC
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search input */}
        <div className="p-6 space-y-4 text-xs">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter File No (e.g. WPD-A20-0104, CF-BOS-0081) or CNIC (36302-...)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-emerald-500/30 focus:border-emerald-500 text-sm font-semibold text-slate-900 focus:outline-none"
            />
          </div>

          {!trimmed && (
            <div className="py-8 text-center text-slate-400 space-y-2">
              <QrCode className="w-10 h-10 mx-auto text-slate-300" />
              <p>Type any File No, CNIC, or Member Name above to verify authenticity.</p>
              <div className="flex flex-wrap justify-center gap-1.5 pt-2">
                <span className="text-[10px] text-slate-400">Try sample:</span>
                <button
                  type="button"
                  onClick={() => setQuery('WPD-A20-0104')}
                  className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px]"
                >
                  WPD-A20-0104
                </button>
                <button
                  type="button"
                  onClick={() => setQuery('CF-BOS-0081')}
                  className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px]"
                >
                  CF-BOS-0081
                </button>
                <button
                  type="button"
                  onClick={() => setQuery('MPC-B10-0220')}
                  className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px]"
                >
                  MPC-B10-0220
                </button>
              </div>
            </div>
          )}

          {trimmed && !hasMatches && (
            <div className="p-6 rounded-xl bg-red-50 border border-red-200 text-center space-y-2 text-red-700">
              <AlertTriangle className="w-8 h-8 text-red-500 mx-auto" />
              <div className="font-bold text-sm">No Record Found</div>
              <p className="text-xs text-red-600">
                The file number or CNIC <strong className="font-mono">{query}</strong> does not match any registered installment or cash file.
              </p>
            </div>
          )}

          {hasMatches && (
            <div className="space-y-3 max-h-[60vh] overflow-y-auto">
              {/* Installment Files matches */}
              {matchingInstallmentFiles.map((f) => {
                const totalPaid = f.installments.reduce((sum, i) => sum + (i.amountPaid || 0), 0);
                return (
                  <div
                    key={f.id}
                    className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 hover:bg-emerald-50 transition space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span className="font-mono font-extrabold text-sm text-slate-900">{f.fileNo}</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          {f.category} • {f.size}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold uppercase text-emerald-700">Verified Genuine</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                      <div>
                        <span className="text-slate-400">Allottee:</span>{' '}
                        <strong className="text-slate-900">{f.currentOwner.fullName}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">CNIC:</span>{' '}
                        <span className="font-mono font-semibold text-slate-700">{f.currentOwner.cnic}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Paid:</span>{' '}
                        <strong className="text-emerald-700">{formatPKR(totalPaid)}</strong> / {formatPKR(f.totalPrice)}
                      </div>
                      <div>
                        <span className="text-slate-400">Status:</span>{' '}
                        <span className="font-bold text-slate-800">{f.status}</span>
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() => {
                          onSelectInstallmentFile(f);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition"
                      >
                        Open Ledger <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Cash Files matches */}
              {matchingCashFiles.map((f) => (
                <div
                  key={f.id}
                  className="p-4 rounded-xl border border-teal-200 bg-teal-50/40 hover:bg-teal-50 transition space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-teal-600" />
                      <span className="font-mono font-extrabold text-sm text-slate-900">{f.fileNo}</span>
                      <span className="px-2 py-0.5 rounded bg-teal-100 text-teal-800 text-[10px] font-bold">
                        {f.site} ({f.mozajat})
                      </span>
                    </div>
                    <span className="text-[10px] font-bold uppercase text-teal-700">Verified Cash File</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                    <div>
                      <span className="text-slate-400">Buyer:</span>{' '}
                      <strong className="text-slate-900">{f.currentOwner.fullName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">CNIC:</span>{' '}
                      <span className="font-mono font-semibold text-slate-700">{f.currentOwner.cnic}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Paid:</span>{' '}
                      <strong className="text-teal-700">{formatPKR(f.tokenOrBayanaPaid)}</strong> of {formatPKR(f.totalCashPrice)}
                    </div>
                    <div>
                      <span className="text-slate-400">Registry:</span>{' '}
                      <span className="font-bold text-slate-800">{f.registryIntiqalStatus}</span>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => {
                        onSelectCashFile(f);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs transition"
                    >
                      Open File <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
