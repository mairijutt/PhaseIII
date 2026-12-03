import React, { useState, useEffect } from 'react';
import { X, Layers, Banknote, UserCheck, Check, ShieldCheck } from 'lucide-react';
import { 
  InstallmentFile, 
  CashFile, 
  InstallmentCategory, 
  PlotSize, 
  CashFileSite, 
  PLOT_SIZE_CONFIG 
} from '../types';
import {
  CASH_FILE_NO_PREFIX,
  INSTALLMENT_FILE_NO_PREFIX,
  INSTALLMENT_FILE_NO_MIDDLE,
  buildCashFileNo,
  buildInstallmentFileNo,
  getPlotSizeLetter,
  parseCashFileNo,
  parseInstallmentFileNo,
} from '../utils/fileNo';

interface AddFileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveInstallment: (file: InstallmentFile) => void;
  onSaveCash: (file: CashFile) => void;
  initialType?: 'Installment' | 'Cash';
}

export const AddFileModal: React.FC<AddFileModalProps> = ({
  isOpen,
  onClose,
  onSaveInstallment,
  onSaveCash,
  initialType = 'Installment',
}) => {
  // Main Category Dropdown: Installment File or Cash File
  const [fileCategoryType, setFileCategoryType] = useState<'Installment' | 'Cash'>(initialType);

  // If Installment File:
  // Dropdown 1: Wapda, Mapco, Govt, General Public
  const [installmentCategory, setInstallmentCategory] = useState<InstallmentCategory>('Wapda');
  // Dropdown 2: A20, B10, C7, D5
  const [installmentSize, setInstallmentSize] = useState<PlotSize>('A20');
  const [installmentRegNo, setInstallmentRegNo] = useState('1961');

  // If Cash File:
  // Dropdown 1: Site -> Khanewal Road, Mattital Road, Bosan Road
  const [cashSite, setCashSite] = useState<CashFileSite>('Khanewal Road');
  // Dropdown 2 / Input: Mozajat
  const [cashMozajat, setCashMozajat] = useState('Mauza Durana Langana');
  // Dropdown 3: Size
  const [cashSizeDesc, setCashSizeDesc] = useState<PlotSize>('B10');
  const [cashEndNo, setCashEndNo] = useState('123');
  const [khasraNo, setKhasraNo] = useState('');

  // Owner Details
  const [fullName, setFullName] = useState('');
  const [fatherOrHusbandName, setFatherOrHusbandName] = useState('');
  const [cnic, setCnic] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('Multan, Punjab');
  const [nomineeName, setNomineeName] = useState('');
  const [nomineeRelation, setNomineeRelation] = useState('Son');

  useEffect(() => {
    if (isOpen) {
      setInstallmentRegNo(String(Math.floor(1000 + Math.random() * 9000)));
      setCashEndNo(String(Math.floor(100 + Math.random() * 900)));
    }
  }, [isOpen]);

  const installmentFileNo = buildInstallmentFileNo(installmentRegNo, installmentSize);
  const cashFileNo = buildCashFileNo(cashEndNo);

  // Update default Mozajat when site changes
  const handleSiteChange = (site: CashFileSite) => {
    setCashSite(site);
    if (site.includes('Khanewal')) {
      setCashMozajat('Mauza Durana Langana');
    } else if (site.includes('Mattital')) {
      setCashMozajat('Mauza Mattital');
    } else {
      setCashMozajat('Mauza Bosan');
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const now = new Date().toISOString();

    if (fileCategoryType === 'Installment') {
      const newFile: InstallmentFile = {
        id: `inst-file-${Date.now()}`,
        fileNo: installmentFileNo,
        membershipNo: '',
        category: installmentCategory,
        size: installmentSize,
        bookingDate: now.split('T')[0],
        totalPrice: 0, // Not managing file price
        downPayment: 0,
        installmentCount: 0,
        installmentFrequency: 'Quarterly',
        installments: [],
        currentOwner: {
          fullName,
          fatherOrHusbandName,
          cnic,
          phone,
          address,
          city: 'Multan',
          nomineeName,
          nomineeRelation,
        },
        transferHistory: [],
        status: 'Active',
        notes: `Registered under WECHS Phase III (${installmentCategory} - ${installmentSize}).`,
        createdAt: now,
        updatedAt: now,
      };

      onSaveInstallment(newFile);
    } else {
      const marlas =
        cashSizeDesc === 'A20'
          ? 20
          : cashSizeDesc === 'B10'
          ? 10
          : cashSizeDesc === 'C7'
          ? 7
          : 5;

      const newCashFile: CashFile = {
        id: `cash-file-${Date.now()}`,
        fileNo: cashFileNo,
        site: cashSite,
        mozajat: cashMozajat,
        khasraNo: khasraNo || 'Kh-112/3',
        sizeDescription: PLOT_SIZE_CONFIG[cashSizeDesc].title,
        marlas,
        dimensions: PLOT_SIZE_CONFIG[cashSizeDesc].typicalDimensions,
        bookingDate: now.split('T')[0],
        totalCashPrice: 0, // Not managing file price
        tokenOrBayanaPaid: 0,
        remainingCashPayable: 0,
        paymentMethod: 'Cash',
        receiptNo: `RCT-${Math.floor(10000 + Math.random() * 90000)}`,
        currentOwner: {
          fullName,
          fatherOrHusbandName,
          cnic,
          phone,
          address,
          city: 'Multan',
          nomineeName,
          nomineeRelation,
        },
        transferHistory: [],
        registryIntiqalStatus: 'Registered / Intiqal Complete',
        possessionStatus: 'Open File',
        status: 'Active',
        notes: `Cash File at ${cashSite} (${cashMozajat}).`,
        createdAt: now,
        updatedAt: now,
      };

      onSaveCash(newCashFile);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white tracking-tight">
                WECHS Multan Phase III - Add File
              </h2>
              <p className="text-xs text-slate-400">
                Register a new file into the society database
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto max-h-[80vh]">
          {/* Section 1: Main File Category Dropdown */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-black uppercase tracking-wider text-slate-900">
                1. Select File Category
              </label>
            </div>

            <select
              value={fileCategoryType}
              onChange={(e) => setFileCategoryType(e.target.value as 'Installment' | 'Cash')}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Installment">Installment File (Wapda, Mapco, Govt, General Public)</option>
              <option value="Cash">Cash File (Khanewal Road, Mattital Road, Bosan Road)</option>
            </select>
          </div>

          {/* Section 2A: If Installment File Chosen */}
          {fileCategoryType === 'Installment' && (
            <div className="p-4 rounded-xl bg-emerald-50/40 border border-emerald-200 space-y-4">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-700" />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-950">
                  Installment File Particulars
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Quota Category Dropdown */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Quota Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={installmentCategory}
                    onChange={(e) => setInstallmentCategory(e.target.value as InstallmentCategory)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Wapda">Wapda</option>
                    <option value="Mapco">Mapco</option>
                    <option value="Govt">Govt</option>
                    <option value="General Public">General Public</option>
                  </select>
                </div>

                {/* Plot Size Dropdown accordingly */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Plot Size <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={installmentSize}
                    onChange={(e) => setInstallmentSize(e.target.value as PlotSize)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="A20">A - 1 Kanal (20 Marla)</option>
                    <option value="B10">B - 10 Marla</option>
                    <option value="C7">C - 7 Marla</option>
                    <option value="D5">D - 5 Marla</option>
                  </select>
                </div>

                {/* Structured File / Reg No */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    File / Reg Number <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center rounded-xl border border-slate-200 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-emerald-500">
                    <span className="px-2.5 py-2 bg-slate-100 border-r border-slate-200 font-mono text-[11px] font-bold text-slate-600 select-none shrink-0">
                      {INSTALLMENT_FILE_NO_PREFIX}
                    </span>
                    <input
                      type="text"
                      required
                      value={installmentRegNo}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val.toUpperCase().includes('NO.WECHSM/APPLICATION/REG.NO:')) {
                          const parsed = parseInstallmentFileNo(val);
                          setInstallmentRegNo(parsed.regNo);
                          if (parsed.size) setInstallmentSize(parsed.size);
                        } else {
                          setInstallmentRegNo(val);
                        }
                      }}
                      placeholder="1961"
                      className="min-w-[68px] w-full px-2.5 py-2 text-xs font-mono font-bold text-slate-900 bg-white focus:outline-none"
                    />
                    <span className="px-2.5 py-2 bg-slate-100 border-l border-slate-200 font-mono text-[11px] font-black text-emerald-800 select-none shrink-0">
                      {INSTALLMENT_FILE_NO_MIDDLE}
                      {getPlotSizeLetter(installmentSize)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Section 2B: If Cash File Chosen */}
          {fileCategoryType === 'Cash' && (
            <div className="p-4 rounded-xl bg-teal-50/40 border border-teal-200 space-y-4">
              <div className="flex items-center gap-2">
                <Banknote className="w-4 h-4 text-teal-700" />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-teal-950">
                  Cash File Particulars
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Site Dropdown: Khanewal Road, Mattital Road, Bosan Road */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Site Location <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={cashSite}
                    onChange={(e) => handleSiteChange(e.target.value as CashFileSite)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="Khanewal Road">Khanewal Road</option>
                    <option value="Mattital Road">Mattital Road</option>
                    <option value="Bosan Road">Bosan Road</option>
                  </select>
                </div>

                {/* Mozajat Dropdown / Input */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mozajat / Mauza <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={cashMozajat}
                    onChange={(e) => setCashMozajat(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="Mauza Durana Langana">Mauza Durana Langana</option>
                    <option value="Mauza Mattital">Mauza Mattital</option>
                    <option value="Mauza Bosan">Mauza Bosan</option>
                    <option value="Mauza Alamgir">Mauza Alamgir</option>
                    <option value="Mauza Bahauddin Zakariya">Mauza Bahauddin Zakariya</option>
                  </select>
                </div>

                {/* Size accordingly */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Plot Size <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={cashSizeDesc}
                    onChange={(e) => setCashSizeDesc(e.target.value as PlotSize)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="A20">A - 1 Kanal (20 Marla)</option>
                    <option value="B10">B - 10 Marla</option>
                    <option value="C7">C - 7 Marla</option>
                    <option value="D5">D - 5 Marla</option>
                  </select>
                </div>

                {/* Structured Cash File No */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    File Number <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center rounded-xl border border-slate-200 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-teal-500">
                    <span className="px-2.5 py-2 bg-slate-100 border-r border-slate-200 font-mono text-[11px] font-bold text-slate-600 select-none shrink-0">
                      {CASH_FILE_NO_PREFIX}
                    </span>
                    <input
                      type="text"
                      required
                      value={cashEndNo}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val.toUpperCase().includes('NO.WECHSM/PHASE-III/')) {
                          setCashEndNo(parseCashFileNo(val).endNo);
                        } else {
                          setCashEndNo(val);
                        }
                      }}
                      placeholder="123"
                      className="min-w-[60px] w-full px-2.5 py-2 text-xs font-mono font-bold text-slate-900 bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Section 3: Registered Owner Details */}
          <div className="space-y-4 pt-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-2">
              2. Registered Owner Particulars
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Owner Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Malik Muhammad Farooq"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Father or Husband Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fatherOrHusbandName}
                  onChange={(e) => setFatherOrHusbandName(e.target.value)}
                  placeholder="e.g. Malik Muhammad Nawaz"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  CNIC Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={cnic}
                  onChange={(e) => setCnic(e.target.value)}
                  placeholder="36302-1234567-1"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mobile Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Permanent / Postal Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House #, Street #, Colony, Multan"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nominee Name
                </label>
                <input
                  type="text"
                  value={nomineeName}
                  onChange={(e) => setNomineeName(e.target.value)}
                  placeholder="e.g. Asad Farooq"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nominee Relationship
                </label>
                <select
                  value={nomineeRelation}
                  onChange={(e) => setNomineeRelation(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-900"
                >
                  <option value="Son">Son</option>
                  <option value="Daughter">Daughter</option>
                  <option value="Wife">Wife</option>
                  <option value="Brother">Brother</option>
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                </select>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-md shadow-emerald-950/20 transition"
            >
              <Check className="w-4 h-4" />
              <span>Save &amp; Register File</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
