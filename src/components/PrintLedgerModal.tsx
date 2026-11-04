import React from 'react';
import { X, Printer, Building2, CheckCircle2 } from 'lucide-react';
import { InstallmentFile, PLOT_SIZE_CONFIG } from '../types';
import { formatPKR } from '../services/storageService';

interface PrintLedgerModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: InstallmentFile;
}

export const PrintLedgerModal: React.FC<PrintLedgerModalProps> = ({
  isOpen,
  onClose,
  file,
}) => {
  if (!isOpen) return null;

  const sizeInfo = PLOT_SIZE_CONFIG[file.size];
  const totalPaid = file.installments.reduce((sum, i) => sum + (i.amountPaid || 0), 0);
  const remainingBalance = Math.max(0, file.totalPrice - totalPaid);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 print:p-0 print:bg-white print:fixed print:inset-0">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[96vh] print:max-h-none print:shadow-none print:border-none">
        {/* Top Control Bar */}
        <div className="px-6 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 print:hidden">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-emerald-400" />
            <span className="font-bold text-sm">Official Account Statement &amp; File Ledger</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition"
            >
              <Printer className="w-4 h-4" />
              Print / Save as PDF
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Ledger Document */}
        <div className="p-8 overflow-y-auto print:p-0 print:overflow-visible space-y-6 text-xs text-slate-800">
          {/* Official Letterhead */}
          <div className="text-center pb-4 border-b-2 border-slate-800 space-y-1">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
              PAKESTATE HOUSING AUTHORITY
            </h1>
            <p className="text-xs text-slate-600 font-medium">
              Registered Housing Scheme &amp; Land Revenue Development • Multan
            </p>
            <div className="inline-block px-3 py-1 bg-slate-100 rounded-md font-bold uppercase tracking-widest text-[11px] text-slate-800 mt-2">
              OFFICIAL FILE LEDGER &amp; STATEMENT OF DUES
            </div>
          </div>

          {/* Member & File Particulars Table */}
          <div className="grid grid-cols-2 gap-4 border border-slate-300 p-4 rounded-lg bg-slate-50/50">
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">File Number:</span>
                <span className="font-mono font-bold text-emerald-800 text-sm">{file.fileNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Membership / Reg No:</span>
                <span className="font-mono font-bold text-slate-800">{file.membershipNo || 'MS-PENDING'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Category Quota:</span>
                <span className="font-bold text-slate-800">{file.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Plot Size:</span>
                <span className="font-bold text-slate-800">{file.size} - {sizeInfo?.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Booking Date:</span>
                <span className="font-mono text-slate-800">{file.bookingDate}</span>
              </div>
            </div>

            <div className="space-y-1.5 border-l border-slate-200 pl-4">
              <div className="flex justify-between">
                <span className="text-slate-500">Allottee Name:</span>
                <span className="font-bold text-slate-900">{file.currentOwner.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Father/Husband Name:</span>
                <span className="font-medium text-slate-800">{file.currentOwner.fatherOrHusbandName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">CNIC No:</span>
                <span className="font-mono font-bold text-slate-800">{file.currentOwner.cnic}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Mobile Phone:</span>
                <span className="font-mono text-slate-800">{file.currentOwner.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Nominee / Kin:</span>
                <span className="font-medium text-slate-800">{file.currentOwner.nomineeName} ({file.currentOwner.nomineeRelation})</span>
              </div>
            </div>
          </div>

          {/* Installment Schedule Table */}
          <div className="border border-slate-300 rounded-lg overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Particulars</th>
                  <th className="py-2.5 px-3">Due Date</th>
                  <th className="py-2.5 px-3">Amount Due</th>
                  <th className="py-2.5 px-3">Amount Paid</th>
                  <th className="py-2.5 px-3">Paid Date</th>
                  <th className="py-2.5 px-3">Receipt / Ref</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {file.installments.map((inst) => (
                  <tr key={inst.id} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-mono font-bold text-slate-400">
                      {inst.installmentNo === 0 ? 'DP' : `#${inst.installmentNo}`}
                    </td>
                    <td className="py-2 px-3 font-medium text-slate-800">{inst.title}</td>
                    <td className="py-2 px-3 font-mono text-slate-600">{inst.dueDate}</td>
                    <td className="py-2 px-3 font-bold text-slate-900">{formatPKR(inst.amountDue)}</td>
                    <td className="py-2 px-3 font-bold text-emerald-700">{formatPKR(inst.amountPaid || 0)}</td>
                    <td className="py-2 px-3 font-mono text-slate-600">{inst.paidDate || '-'}</td>
                    <td className="py-2 px-3 font-mono text-[11px] text-slate-700">
                      {inst.receiptNo || '-'}
                    </td>
                    <td className="py-2 px-3 text-right">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        inst.status === 'Paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {inst.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 font-bold border-t-2 border-slate-300 text-slate-900">
                  <td colSpan={3} className="py-3 px-3 text-right uppercase">Total Financial Summary:</td>
                  <td className="py-3 px-3">{formatPKR(file.totalPrice)}</td>
                  <td className="py-3 px-3 text-emerald-800">{formatPKR(totalPaid)}</td>
                  <td colSpan={3} className="py-3 px-3 text-right">
                    Outstanding Due: <span className="text-amber-800 font-bold ml-1">{formatPKR(remainingBalance)}</span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Bottom Certification Box */}
          <div className="p-4 rounded-lg border border-slate-300 bg-slate-50 space-y-2">
            <p className="text-[11px] text-slate-600 leading-relaxed">
              <strong>Official Disclaimer:</strong> This statement reflects the official book records maintained by the society treasury office.
              Final plot allotment, balloting and possession delivery are contingent upon 100% dues clearance and timely clearance of development charges.
            </p>
          </div>

          {/* Official Signatures & Seal */}
          <div className="pt-8 flex justify-between items-end">
            <div className="text-center">
              <div className="w-36 border-b border-slate-700 mb-1" />
              <span className="font-semibold text-slate-700">Accounts Officer</span>
            </div>
            <div className="text-center">
              <div className="w-24 h-24 border-2 border-dashed border-slate-300 rounded-full flex items-center justify-center text-[10px] text-slate-400 font-bold uppercase rotate-[-12deg]">
                Society Seal
              </div>
            </div>
            <div className="text-center">
              <div className="w-36 border-b border-slate-700 mb-1" />
              <span className="font-semibold text-slate-700">Director Land &amp; Allotment</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
