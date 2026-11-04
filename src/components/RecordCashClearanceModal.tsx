import React, { useState } from 'react';
import { X, DollarSign, Check, Banknote } from 'lucide-react';
import { CashFile } from '../types';
import { formatPKR } from '../services/storageService';

interface RecordCashClearanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: CashFile;
  onRecord: (
    fileId: string,
    amount: number,
    details: {
      receiptNo: string;
      paymentMethod: 'Cash' | 'Bank Pay Order' | 'Cross Cheque' | 'Wire Transfer';
      bankReference?: string;
      clearanceDate: string;
    }
  ) => void;
}

export const RecordCashClearanceModal: React.FC<RecordCashClearanceModalProps> = ({
  isOpen,
  onClose,
  file,
  onRecord,
}) => {
  const [amount, setAmount] = useState<number>(file.remainingCashPayable);
  const [receiptNo, setReceiptNo] = useState<string>(`CRCP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Bank Pay Order' | 'Cross Cheque' | 'Wire Transfer'>('Bank Pay Order');
  const [bankReference, setBankReference] = useState<string>('');
  const [clearanceDate, setClearanceDate] = useState<string>(new Date().toISOString().split('T')[0]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0 || !receiptNo) {
      alert('Please enter a valid amount and receipt number.');
      return;
    }

    onRecord(file.id, amount, {
      receiptNo,
      paymentMethod,
      bankReference,
      clearanceDate,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-teal-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Record Cash Balance Payment</h3>
              <p className="text-xs text-slate-400 font-mono">
                {file.fileNo} • {file.site} ({file.mozajat})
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div className="p-3 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-teal-800 uppercase font-bold block">Current Remaining Balance</span>
              <span className="font-extrabold text-base text-teal-900">{formatPKR(file.remainingCashPayable)}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Total Deal</span>
              <span className="font-bold text-slate-700">{formatPKR(file.totalCashPrice)}</span>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Payment Amount (PKR) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold text-slate-900 focus:outline-none focus:border-teal-500"
              required
            />
            <span className="text-[10px] text-slate-400 mt-0.5 block">{formatPKR(amount)}</span>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Payment Method</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as any)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 focus:outline-none focus:border-teal-500"
            >
              <option value="Bank Pay Order">Bank Pay Order / Demand Draft</option>
              <option value="Cash">Cash in Hand</option>
              <option value="Cross Cheque">Cross Cheque</option>
              <option value="Wire Transfer">Wire / RTGS Transfer</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Bank Reference / Cheque No.</label>
            <input
              type="text"
              value={bankReference}
              onChange={(e) => setBankReference(e.target.value)}
              placeholder="e.g. PO-8819203 HBL Cantt"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-teal-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Receipt No <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={receiptNo}
                onChange={(e) => setReceiptNo(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold text-slate-800 focus:outline-none focus:border-teal-500"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Clearance Date <span className="text-red-500">*</span></label>
              <input
                type="date"
                value={clearanceDate}
                onChange={(e) => setClearanceDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-teal-500"
                required
              />
            </div>
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold shadow-md shadow-teal-900/20 transition flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              Clear &amp; Update Cash File
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
