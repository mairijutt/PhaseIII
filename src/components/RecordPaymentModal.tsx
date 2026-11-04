import React, { useState, useEffect } from 'react';
import { X, CreditCard, Check, Building } from 'lucide-react';
import { InstallmentFile, Installment } from '../types';
import { formatPKR } from '../services/storageService';

interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: InstallmentFile;
  installmentId?: string;
  onRecord: (
    fileId: string,
    installmentId: string,
    paymentDetails: {
      amountPaid: number;
      paymentMethod: 'Cash' | 'Bank Pay Order' | 'Online Transfer' | 'Cheque';
      bankName?: string;
      receiptNo: string;
      transactionRef?: string;
      paidDate: string;
      surcharge?: number;
      remarks?: string;
    }
  ) => void;
}

export const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({
  isOpen,
  onClose,
  file,
  installmentId,
  onRecord,
}) => {
  // Find pending installments
  const pendingInstallments = file.installments.filter((i) => i.status !== 'Paid');
  const [selectedInstId, setSelectedInstId] = useState<string>(
    installmentId || (pendingInstallments[0]?.id ?? file.installments[0]?.id)
  );

  const selectedInstallment = file.installments.find((i) => i.id === selectedInstId);

  const dueAmount = selectedInstallment
    ? Math.max(0, selectedInstallment.amountDue - (selectedInstallment.amountPaid || 0))
    : 0;

  const [amountPaid, setAmountPaid] = useState<number>(dueAmount);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Bank Pay Order' | 'Online Transfer' | 'Cheque'>('Bank Pay Order');
  const [bankName, setBankName] = useState<string>('Habib Bank Limited (HBL)');
  const [receiptNo, setReceiptNo] = useState<string>(`RCP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
  const [transactionRef, setTransactionRef] = useState<string>('');
  const [paidDate, setPaidDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [surcharge, setSurcharge] = useState<number>(0);
  const [remarks, setRemarks] = useState<string>('');

  useEffect(() => {
    if (installmentId) {
      setSelectedInstId(installmentId);
    }
  }, [installmentId]);

  useEffect(() => {
    if (selectedInstallment) {
      const remainingDue = Math.max(0, selectedInstallment.amountDue - (selectedInstallment.amountPaid || 0));
      setAmountPaid(remainingDue);
    }
  }, [selectedInstId]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInstId || amountPaid <= 0 || !receiptNo) {
      alert('Please enter a valid amount and receipt number.');
      return;
    }

    onRecord(file.id, selectedInstId, {
      amountPaid,
      paymentMethod,
      bankName,
      receiptNo,
      transactionRef,
      paidDate,
      surcharge,
      remarks,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Record Installment Payment</h3>
              <p className="text-xs text-slate-400 font-mono">
                File: {file.fileNo} • {file.category} ({file.size})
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
          {/* Allottee mini banner */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Allottee</span>
              <span className="font-bold text-slate-900">{file.currentOwner.fullName}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">CNIC</span>
              <span className="font-mono text-slate-700">{file.currentOwner.cnic}</span>
            </div>
          </div>

          {/* Select Installment */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Select Installment to Pay <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedInstId}
              onChange={(e) => setSelectedInstId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-semibold text-slate-800 focus:outline-none focus:border-emerald-500"
            >
              {file.installments.map((inst) => {
                const rem = Math.max(0, inst.amountDue - (inst.amountPaid || 0));
                return (
                  <option key={inst.id} value={inst.id}>
                    {inst.title} - Due: {inst.dueDate} (Remaining: {formatPKR(rem)}) [{inst.status}]
                  </option>
                );
              })}
            </select>
          </div>

          {/* Amount Paid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Amount Paid (PKR) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={amountPaid}
                onChange={(e) => setAmountPaid(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                required
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">{formatPKR(amountPaid)}</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Payment Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={paidDate}
                onChange={(e) => setPaidDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-emerald-500"
                required
              />
            </div>
          </div>

          {/* Payment Method & Bank */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 focus:outline-none focus:border-emerald-500"
              >
                <option value="Bank Pay Order">Bank Pay Order / Demand Draft</option>
                <option value="Online Transfer">Online / Raast Transfer</option>
                <option value="Cash">Cash at Society Counter</option>
                <option value="Cheque">Cross Cheque</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Bank Name / Branch</label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="e.g. HBL Cantt Branch Multan"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Receipt No & Transaction Ref */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Challan / Receipt No <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={receiptNo}
                onChange={(e) => setReceiptNo(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Pay Order / Txn Ref</label>
              <input
                type="text"
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
                placeholder="e.g. PO-8849102"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-slate-800 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Late Surcharge / Remarks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Late Surcharge (if any)</label>
              <input
                type="number"
                value={surcharge}
                onChange={(e) => setSurcharge(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Remarks</label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Optional notes"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Footer Action */}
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
              className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-900/20 transition flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              Post Payment to Ledger
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
