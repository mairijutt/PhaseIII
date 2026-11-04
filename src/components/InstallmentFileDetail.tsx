import React from 'react';
import { 
  ArrowLeft, 
  Layers, 
  CreditCard, 
  ArrowLeftRight, 
  Printer, 
  FileText, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  User, 
  Phone, 
  MapPin, 
  Calendar,
  Building,
  Edit,
  Download
} from 'lucide-react';
import { InstallmentFile, PLOT_SIZE_CONFIG, Installment } from '../types';
import { formatPKR } from '../services/storageService';

interface InstallmentFileDetailProps {
  file: InstallmentFile;
  onBack: () => void;
  onEdit: () => void;
  onPayInstallment: (installmentId?: string) => void;
  onTransferFile: () => void;
  onPrintReceipt: (installment: Installment) => void;
  onPrintLedger: () => void;
}

export const InstallmentFileDetail: React.FC<InstallmentFileDetailProps> = ({
  file,
  onBack,
  onEdit,
  onPayInstallment,
  onTransferFile,
  onPrintReceipt,
  onPrintLedger,
}) => {
  const sizeInfo = PLOT_SIZE_CONFIG[file.size];
  const totalPaid = file.installments.reduce((sum, i) => sum + (i.amountPaid || 0), 0);
  const remainingBalance = Math.max(0, file.totalPrice - totalPaid);
  const progressPercent = file.totalPrice > 0 ? Math.min(100, Math.round((totalPaid / file.totalPrice) * 100)) : 0;
  const paidCount = file.installments.filter((i) => i.status === 'Paid').length;

  return (
    <div className="space-y-6">
      {/* Top Navigation & Actions Bar */}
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
                file.status === 'Complete'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : file.status === 'Transferred'
                  ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}>
                {file.status}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Membership: <strong className="font-mono text-slate-700">{file.membershipNo || 'Pending'}</strong> • Booking Date: {file.bookingDate}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => onPayInstallment()}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-sm transition"
          >
            <CreditCard className="w-3.5 h-3.5" />
            Record Payment
          </button>

          <button
            onClick={onTransferFile}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-sm transition"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Transfer File
          </button>

          <button
            onClick={onPrintLedger}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Ledger
          </button>

          <button
            onClick={onEdit}
            className="p-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-600 transition"
            title="Edit File Info"
          >
            <Edit className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Total Plot Value
          </span>
          <div className="text-xl font-bold text-slate-900 mt-1">
            {formatPKR(file.totalPrice)}
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">
            {file.size} ({sizeInfo?.title})
          </span>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider block">
            Total Paid to Date
          </span>
          <div className="text-xl font-bold text-emerald-700 mt-1">
            {formatPKR(totalPaid)}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">
            {progressPercent}% Cleared ({paidCount} of {file.installments.length} installments)
          </span>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <span className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider block">
            Outstanding Balance
          </span>
          <div className="text-xl font-bold text-amber-600 mt-1">
            {formatPKR(remainingBalance)}
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">
            {file.installments.length - paidCount} installments pending
          </span>
        </div>

        <div className="bg-slate-900 rounded-xl p-4 text-white shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Quota / Size
            </span>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
              {file.category}
            </span>
          </div>
          <div className="mt-2">
            <div className="text-base font-bold text-white">{sizeInfo?.title}</div>
            <div className="text-[11px] text-slate-400">{sizeInfo?.typicalDimensions} ({sizeInfo?.marlas} Marla)</div>
          </div>
        </div>
      </div>

      {/* Owner & Nominee Details Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100 flex items-center justify-between">
          <span>Allottee &amp; Nominee Particulars</span>
          <span className="text-xs text-slate-400 font-normal">Official Registered Records</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          {/* Column 1: Member Info */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Member Name
            </span>
            <div className="font-bold text-sm text-slate-900">{file.currentOwner.fullName}</div>
            <div className="text-slate-600">S/O, D/O: <strong>{file.currentOwner.fatherOrHusbandName}</strong></div>
            <div className="text-slate-600 font-mono">CNIC: <strong>{file.currentOwner.cnic}</strong></div>
          </div>

          {/* Column 2: Contact & Address */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Contact &amp; Location
            </span>
            <div className="text-slate-700">Phone: <strong>{file.currentOwner.phone}</strong></div>
            {file.currentOwner.email && <div className="text-slate-600">Email: {file.currentOwner.email}</div>}
            <div className="text-slate-600">
              Address: {file.currentOwner.address}, {file.currentOwner.city}
            </div>
          </div>

          {/* Column 3: Nominee */}
          <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Next of Kin / Nominee
            </span>
            <div className="font-bold text-slate-800">{file.currentOwner.nomineeName || 'N/A'}</div>
            <div className="text-slate-600">Relation: <strong>{file.currentOwner.nomineeRelation}</strong></div>
            {file.currentOwner.nomineeCnic && (
              <div className="text-slate-600 font-mono text-[11px]">
                CNIC: {file.currentOwner.nomineeCnic}
              </div>
            )}
          </div>
        </div>

        {file.notes && (
          <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600 bg-amber-50/50 p-3 rounded-lg border border-amber-100">
            <strong>Notes / Plot Remarks:</strong> {file.notes}
          </div>
        )}
      </div>

      {/* Installment Ledger Schedule */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Installment Schedule &amp; Payment Ledger</h3>
            <p className="text-xs text-slate-500">
              Complete breakdown of Down Payment and {file.installmentCount} {file.installmentFrequency} installments
            </p>
          </div>
          <button
            onClick={onPrintLedger}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Ledger Statement
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Installment Title</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Amount Due</th>
                <th className="py-3 px-4">Amount Paid</th>
                <th className="py-3 px-4">Paid Date</th>
                <th className="py-3 px-4">Bank / Receipt #</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {file.installments.map((inst) => {
                const isPaid = inst.status === 'Paid';
                const isPartial = inst.status === 'Partial';
                const isPending = inst.status === 'Pending';

                return (
                  <tr key={inst.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-mono font-bold text-slate-400">
                      {inst.installmentNo === 0 ? 'DP' : `#${inst.installmentNo}`}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {inst.title}
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-mono">
                      {inst.dueDate}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {formatPKR(inst.amountDue)}
                    </td>
                    <td className="py-3 px-4 font-bold text-emerald-700">
                      {formatPKR(inst.amountPaid || 0)}
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-mono">
                      {inst.paidDate || '-'}
                    </td>
                    <td className="py-3 px-4">
                      {inst.receiptNo ? (
                        <div>
                          <div className="font-mono text-slate-800 font-bold">{inst.receiptNo}</div>
                          <div className="text-[10px] text-slate-400 truncate max-w-[150px]">{inst.bankName || inst.paymentMethod}</div>
                        </div>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        isPaid
                          ? 'bg-emerald-100 text-emerald-800'
                          : isPartial
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {inst.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {!isPaid && (
                          <button
                            onClick={() => onPayInstallment(inst.id)}
                            className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-sm transition"
                          >
                            Pay
                          </button>
                        )}
                        {(isPaid || isPartial) && (
                          <button
                            onClick={() => onPrintReceipt(inst)}
                            title="Print Official Payment Challan"
                            className="p-1 rounded-md border border-slate-300 hover:bg-slate-100 text-slate-700 transition"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transfer History Section */}
      {file.transferHistory && file.transferHistory.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-indigo-600" />
            File Transfer &amp; Mutation History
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
                <div className="text-right sm:text-right">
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
