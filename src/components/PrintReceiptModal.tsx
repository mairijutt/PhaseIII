import React from 'react';
import { X, Printer, Building2, CheckCircle2 } from 'lucide-react';
import { InstallmentFile, CashFile, Installment } from '../types';
import { formatPKR } from '../services/storageService';

interface PrintReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: InstallmentFile | CashFile;
  installment?: Installment;
  isCashFile?: boolean;
}

export const PrintReceiptModal: React.FC<PrintReceiptModalProps> = ({
  isOpen,
  onClose,
  file,
  installment,
  isCashFile = false,
}) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const amount = isCashFile
    ? (file as CashFile).tokenOrBayanaPaid
    : (installment?.amountPaid || installment?.amountDue || 0);

  const receiptNo = isCashFile
    ? (file as CashFile).receiptNo
    : (installment?.receiptNo || 'RCP-OFFICIAL');

  const paymentDate = isCashFile
    ? (file as CashFile).bookingDate
    : (installment?.paidDate || installment?.dueDate || new Date().toISOString().split('T')[0]);

  const copies = ['BANK COPY', 'SOCIETY COPY', 'MEMBER COPY'];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 print:p-0 print:bg-white print:fixed print:inset-0">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[96vh] print:max-h-none print:shadow-none print:border-none">
        {/* Top Control Bar (Hidden on print) */}
        <div className="px-6 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 print:hidden">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-emerald-400" />
            <span className="font-bold text-sm">Official Bank &amp; Society Challan / Payment Receipt</span>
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

        {/* Printable Voucher Area - 3 Column Layout standard in Pakistani Societies */}
        <div className="p-4 sm:p-6 overflow-y-auto print:p-0 print:overflow-visible">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 print:grid-cols-3 print:gap-2">
            {copies.map((copyTitle) => (
              <div
                key={copyTitle}
                className="border-2 border-dashed border-slate-300 p-4 rounded-xl bg-white flex flex-col justify-between text-[11px] leading-tight space-y-3"
              >
                {/* Header */}
                <div className="text-center pb-2 border-b border-slate-200">
                  <div className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700 bg-emerald-50 py-0.5 rounded mb-1">
                    {copyTitle}
                  </div>
                  <h2 className="font-black text-sm text-slate-900 uppercase tracking-tight">
                    PAKESTATE HOUSING
                  </h2>
                  <p className="text-[9px] text-slate-500">
                    Scheme Registry &amp; File Management
                  </p>
                </div>

                {/* Receipt Details */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center bg-slate-50 p-1.5 rounded">
                    <span className="text-slate-500">Receipt No:</span>
                    <span className="font-mono font-bold text-slate-900">{receiptNo}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Date:</span>
                    <span className="font-mono text-slate-800">{paymentDate}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">File No:</span>
                    <span className="font-mono font-bold text-emerald-800">{file.fileNo}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">
                      {isCashFile ? 'Site / Road:' : 'Category / Quota:'}
                    </span>
                    <span className="font-bold text-slate-800">
                      {isCashFile ? (file as CashFile).site : (file as InstallmentFile).category}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">
                      {isCashFile ? 'Mozajat:' : 'Plot Size:'}
                    </span>
                    <span className="font-bold text-slate-800">
                      {isCashFile ? (file as CashFile).mozajat : (file as InstallmentFile).size}
                    </span>
                  </div>
                </div>

                {/* Member Particulars */}
                <div className="p-2 rounded bg-slate-50 border border-slate-100 space-y-1">
                  <div className="font-bold text-slate-900">{file.currentOwner.fullName}</div>
                  <div className="text-[10px] text-slate-500">S/O: {file.currentOwner.fatherOrHusbandName}</div>
                  <div className="text-[10px] font-mono text-slate-600">CNIC: {file.currentOwner.cnic}</div>
                  <div className="text-[10px] text-slate-600">Cell: {file.currentOwner.phone}</div>
                </div>

                {/* Payment Breakdown */}
                <div className="space-y-1 border-t border-slate-200 pt-2">
                  <div className="text-[10px] font-bold text-slate-700">
                    Particulars: {installment?.title || (isCashFile ? 'Cash Land Deal / Bayana' : 'Down Payment')}
                  </div>
                  <div className="flex justify-between items-center text-xs font-black text-slate-900 bg-emerald-100/70 p-2 rounded">
                    <span>AMOUNT PAID:</span>
                    <span className="text-emerald-900">{formatPKR(amount)}</span>
                  </div>
                  <div className="text-[9px] text-slate-500 italic">
                    Method: {installment?.paymentMethod || (isCashFile ? (file as CashFile).paymentMethod : 'Bank Deposit')}
                  </div>
                </div>

                {/* Signatures & Seal */}
                <div className="pt-4 border-t border-slate-200 flex justify-between items-end text-[9px] text-slate-500">
                  <div className="text-center">
                    <div className="w-16 border-b border-slate-400 mb-1" />
                    <span>Member Signature</span>
                  </div>
                  <div className="text-center">
                    <div className="w-16 border-b border-slate-400 mb-1" />
                    <span>Cashier / Officer</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
