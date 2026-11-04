import React from 'react';
import { 
  ArrowLeft, 
  Banknote, 
  MapPin, 
  CreditCard, 
  ArrowLeftRight, 
  Printer, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Edit,
  DollarSign,
  ShieldCheck
} from 'lucide-react';
import { CashFile } from '../types';
import { formatPKR } from '../services/storageService';

interface CashFileDetailProps {
  file: CashFile;
  onBack: () => void;
  onEdit: () => void;
  onRecordCashPayment: () => void;
  onTransferFile: () => void;
  onPrintCashReceipt: () => void;
}

export const CashFileDetail: React.FC<CashFileDetailProps> = ({
  file,
  onBack,
  onEdit,
  onRecordCashPayment,
  onTransferFile,
  onPrintCashReceipt,
}) => {
  const isFullyPaid = file.remainingCashPayable === 0;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xl font-extrabold text-slate-900">
                {file.fileNo}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                isFullyPaid
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-amber-100 text-amber-800 border border-amber-200'
              }`}>
                {isFullyPaid ? '100% Cash Paid' : 'Bayana Paid (Balance Due)'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
              <span className="font-semibold text-slate-700">{file.site}</span>
              <span>•</span>
              <span className="text-teal-700 font-bold">{file.mozajat}</span>
              <span>•</span>
              <span>Booking: {file.bookingDate}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {!isFullyPaid && (
            <button
              onClick={onRecordCashPayment}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs shadow-sm transition"
            >
              <DollarSign className="w-3.5 h-3.5" />
              Clear Remaining Cash
            </button>
          )}

          <button
            onClick={onTransferFile}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-sm transition"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Transfer File
          </button>

          <button
            onClick={onPrintCashReceipt}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Receipt
          </button>

          <button
            onClick={onEdit}
            className="p-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-600 transition"
            title="Edit File"
          >
            <Edit className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Financial deal summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Total Cash Deal Price
          </span>
          <div className="text-xl font-bold text-slate-900 mt-1">
            {formatPKR(file.totalCashPrice)}
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">
            Receipt #{file.receiptNo}
          </span>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <span className="text-[11px] font-semibold text-teal-700 uppercase tracking-wider block">
            Token / Cash Received
          </span>
          <div className="text-xl font-bold text-teal-700 mt-1">
            {formatPKR(file.tokenOrBayanaPaid)}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">
            Via {file.paymentMethod}
          </span>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <span className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider block">
            Remaining Cash Balance
          </span>
          <div className="text-xl font-bold text-amber-600 mt-1">
            {formatPKR(file.remainingCashPayable)}
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">
            {file.remainingCashPayable === 0 ? 'Full Payment Cleared' : 'Payable upon Registry/Fard'}
          </span>
        </div>

        <div className="bg-slate-900 rounded-xl p-4 text-white shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Land Location
            </span>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-teal-500/20 text-teal-300">
              {file.site}
            </span>
          </div>
          <div className="mt-2">
            <div className="text-base font-bold text-white">{file.mozajat}</div>
            <div className="text-[11px] text-slate-400">
              Khasra: {file.khasraNo || 'N/A'} • {file.sizeDescription}
            </div>
          </div>
        </div>
      </div>

      {/* Land & Revenue Particulars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Land Particulars Box */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-teal-600" />
            Revenue Land Particulars (Mozajat &amp; Khasra)
          </h3>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Road / Location Site</span>
              <span className="font-bold text-slate-900">{file.site}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Mozajat (Revenue Mauza)</span>
              <span className="font-bold text-teal-800">{file.mozajat}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Khasra Number</span>
              <span className="font-mono font-bold text-slate-900">{file.khasraNo || 'Under Demarcation'}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Khatoni / Khewat</span>
              <span className="font-mono text-slate-700">
                {file.khatoniNo ? `Khatoni: ${file.khatoniNo}` : '-'} {file.khewatNo ? `• Khewat: ${file.khewatNo}` : ''}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Plot / Land Area</span>
              <span className="font-bold text-slate-900">{file.sizeDescription} ({file.marlas} Marla)</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Dimensions</span>
              <span className="font-mono text-slate-700">{file.dimensions || 'Standard'}</span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Registry / Intiqal</span>
              <span className="font-bold text-slate-800 mt-1 block">{file.registryIntiqalStatus}</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Physical Possession</span>
              <span className="font-bold text-slate-800 mt-1 block">{file.possessionStatus}</span>
            </div>
          </div>
        </div>

        {/* Buyer & Payment Particulars Box */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Buyer Details &amp; Payment Cleared
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Buyer Full Name</span>
              <div className="font-bold text-base text-slate-900">{file.currentOwner.fullName}</div>
              <div className="text-slate-600">S/O, D/O: {file.currentOwner.fatherOrHusbandName}</div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">CNIC No</span>
                <span className="font-mono font-bold text-slate-800">{file.currentOwner.cnic}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Phone Number</span>
                <span className="font-semibold text-slate-800">{file.currentOwner.phone}</span>
              </div>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Address</span>
              <div className="text-slate-700">{file.currentOwner.address}, {file.currentOwner.city}</div>
            </div>

            <div className="p-3 rounded-lg bg-teal-50/50 border border-teal-100">
              <span className="text-[10px] text-teal-700 font-bold uppercase tracking-wider block">Nominee Information</span>
              <div className="font-bold text-slate-800 mt-0.5">{file.currentOwner.nomineeName || 'N/A'} ({file.currentOwner.nomineeRelation})</div>
            </div>
          </div>
        </div>
      </div>

      {/* Notes / Special Terms */}
      {file.notes && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm text-xs text-slate-600">
          <strong className="text-slate-800">Deal Notes:</strong> {file.notes}
        </div>
      )}

      {/* Transfer History */}
      {file.transferHistory && file.transferHistory.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-indigo-600" />
            Cash File Transfer &amp; Mutation History
          </h3>

          <div className="space-y-2">
            {file.transferHistory.map((tr) => (
              <div key={tr.id} className="p-3 rounded-lg bg-indigo-50/50 border border-indigo-100 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-indigo-950 font-mono">
                    Transfer #{tr.transferNo} • Date: {tr.transferDate}
                  </div>
                  <div className="text-slate-600 mt-1">
                    From: <strong>{tr.previousOwner.fullName}</strong> ({tr.previousOwner.cnic}) ➔ To: <strong>{tr.newOwner.fullName}</strong> ({tr.newOwner.cnic})
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-bold text-indigo-900">{formatPKR(tr.transferFee)} Fee</span>
                  <div className="text-[10px] text-slate-500 font-mono">Affidavit: {tr.affidavitNo}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
