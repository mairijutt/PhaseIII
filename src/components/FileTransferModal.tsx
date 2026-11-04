import React, { useState } from 'react';
import { X, ArrowLeftRight, Check, UserPlus } from 'lucide-react';
import { InstallmentFile, CashFile, OwnerDetails } from '../types';
import { formatPKR } from '../services/storageService';

interface FileTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: InstallmentFile | CashFile;
  isCashFile: boolean;
  onTransfer: (
    fileId: string,
    newOwner: OwnerDetails,
    transferData: {
      transferFee: number;
      affidavitNo: string;
      transferOfficer: string;
      remarks?: string;
    }
  ) => void;
}

export const FileTransferModal: React.FC<FileTransferModalProps> = ({
  isOpen,
  onClose,
  file,
  isCashFile,
  onTransfer,
}) => {
  const currentOwner = file.currentOwner;

  // New Owner Form State
  const [newFullName, setNewFullName] = useState('');
  const [newFatherName, setNewFatherName] = useState('');
  const [newCnic, setNewCnic] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAltPhone, setNewAltPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newCity, setNewCity] = useState('Multan');
  const [newNomineeName, setNewNomineeName] = useState('');
  const [newNomineeRelation, setNewNomineeRelation] = useState('Son');
  const [newNomineeCnic, setNewNomineeCnic] = useState('');

  // Transfer legalities
  const [transferFee, setTransferFee] = useState<number>(50000);
  const [affidavitNo, setAffidavitNo] = useState<string>(`AFF-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`);
  const [transferOfficer, setTransferOfficer] = useState<string>('Director Land & Transfer Management');
  const [remarks, setRemarks] = useState<string>('Both parties appeared and verified biometric thumb impressions.');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!newFullName || !newFatherName || !newCnic || !newPhone || !newAddress) {
      alert('Please fill in all mandatory new owner fields.');
      return;
    }

    if (newCnic === currentOwner.cnic) {
      alert('New owner CNIC cannot be identical to the current owner CNIC.');
      return;
    }

    const newOwner: OwnerDetails = {
      fullName: newFullName,
      fatherOrHusbandName: newFatherName,
      cnic: newCnic,
      phone: newPhone,
      altPhone: newAltPhone,
      email: newEmail,
      address: newAddress,
      city: newCity,
      nomineeName: newNomineeName,
      nomineeRelation: newNomineeRelation,
      nomineeCnic: newNomineeCnic,
    };

    onTransfer(file.id, newOwner, {
      transferFee,
      affidavitNo,
      transferOfficer,
      remarks,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center">
              <ArrowLeftRight className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Legal File Mutation &amp; Transfer</h3>
              <p className="text-xs text-slate-400 font-mono">
                File: {file.fileNo} {isCashFile ? `• ${(file as CashFile).site}` : `• ${(file as InstallmentFile).category}`}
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
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto text-xs">
          {/* Current Owner Banner */}
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1">
            <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider">
              Transferor (Current Registered Owner)
            </span>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div>
                <strong className="text-slate-900 text-sm">{currentOwner.fullName}</strong>
                <span className="text-slate-600 ml-2">S/O, D/O: {currentOwner.fatherOrHusbandName}</span>
              </div>
              <div className="font-mono text-slate-700 font-bold">
                CNIC: {currentOwner.cnic}
              </div>
            </div>
          </div>

          {/* New Transferee (Purchaser) Information */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-600" />
              Transferee Particulars (New Purchaser)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  New Owner Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  placeholder="e.g. Malik Muhammad Farooq"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Father / Husband Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newFatherName}
                  onChange={(e) => setNewFatherName(e.target.value)}
                  placeholder="e.g. Malik Abdul Majeed"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  New Owner CNIC <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newCnic}
                  onChange={(e) => setNewCnic(e.target.value)}
                  placeholder="36302-XXXXXXX-X"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Mobile Phone <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="0300-XXXXXXX"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Permanent Address <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                placeholder="Residential Address, City"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            {/* Nominee */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nominee Name</label>
                <input
                  type="text"
                  value={newNomineeName}
                  onChange={(e) => setNewNomineeName(e.target.value)}
                  placeholder="Nominee Name"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nominee Relation</label>
                <select
                  value={newNomineeRelation}
                  onChange={(e) => setNewNomineeRelation(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Son">Son</option>
                  <option value="Daughter">Daughter</option>
                  <option value="Wife">Wife</option>
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                  <option value="Brother">Brother</option>
                </select>
              </div>
            </div>
          </div>

          {/* Transfer Legalities */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-600" />
              Transfer Legalities &amp; Fees
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Transfer Fee (PKR)</label>
                <input
                  type="number"
                  value={transferFee}
                  onChange={(e) => setTransferFee(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">{formatPKR(transferFee)}</span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Affidavit Stamp No.</label>
                <input
                  type="text"
                  value={affidavitNo}
                  onChange={(e) => setAffidavitNo(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-slate-800 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Transfer Officer</label>
                <input
                  type="text"
                  value={transferOfficer}
                  onChange={(e) => setTransferOfficer(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Mutation Remarks</label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Footer Actions */}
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
              className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-md shadow-indigo-900/20 transition flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              Execute Official Transfer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
