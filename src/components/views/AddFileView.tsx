import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  ArrowLeft, 
  Save, 
  Layers, 
  Banknote, 
  UserCheck, 
  ShieldCheck, 
  Check, 
  CheckCircle2, 
  HelpCircle,
  FileText
} from 'lucide-react';
import { 
  InstallmentFile, 
  CashFile, 
  InstallmentCategory, 
  PlotSize, 
  CashFileSite, 
  PLOT_SIZE_CONFIG,
  UserSession
} from '../../types';

interface AddFileViewProps {
  currentUser: UserSession;
  onBack: () => void;
  onSaveInstallment: (file: InstallmentFile) => void;
  onSaveCash: (file: CashFile) => void;
  initialType?: 'Installment' | 'Cash';
}

export const AddFileView: React.FC<AddFileViewProps> = ({
  currentUser,
  onBack,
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
  const [installmentFileNo, setInstallmentFileNo] = useState('');
  const [membershipNo, setMembershipNo] = useState('');

  // If Cash File:
  // Dropdown 1: Site -> Khanewal Road, Mattital Road, Bosan Road
  const [cashSite, setCashSite] = useState<CashFileSite>('Khanewal Road');
  // Dropdown 2 / Input: Mozajat
  const [cashMozajat, setCashMozajat] = useState('Mauza Durana Langana');
  // Dropdown 3: Size
  const [cashSizeDesc, setCashSizeDesc] = useState<PlotSize>('B10');
  const [cashFileNo, setCashFileNo] = useState('');
  const [khasraNo, setKhasraNo] = useState('');

  // Owner Details
  const [fullName, setFullName] = useState('');
  const [fatherOrHusbandName, setFatherOrHusbandName] = useState('');
  const [cnic, setCnic] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('Multan, Punjab');
  const [nomineeName, setNomineeName] = useState('');
  const [nomineeRelation, setNomineeRelation] = useState('Son');

  // Fixed Transfer Cost: Rs. 10,000 (as instructed: no file price or installment calculation)
  const FIXED_TRANSFER_FEE = 10000;

  // Auto-generate suggested file and membership numbers
  useEffect(() => {
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    if (fileCategoryType === 'Installment') {
      const catPrefix = 
        installmentCategory === 'Wapda' ? 'WPD' :
        installmentCategory === 'Mapco' ? 'MEP' :
        installmentCategory === 'Govt' ? 'GVT' : 'GP';
      setInstallmentFileNo(`${catPrefix}-${installmentSize}-${randomSuffix}`);
      setMembershipNo(`MEM-${catPrefix}-${Math.floor(1000 + Math.random() * 9000)}`);
    } else {
      const sitePrefix = 
        cashSite.includes('Khanewal') ? 'KHW' :
        cashSite.includes('Mattital') || cashSite.includes('Matttal') ? 'MTT' : 'BOS';
      setCashFileNo(`CF-${sitePrefix}-${randomSuffix}`);
      setKhasraNo(`${Math.floor(100 + Math.random() * 400)}/${Math.floor(1 + Math.random() * 9)}`);
    }
  }, [fileCategoryType, installmentCategory, installmentSize, cashSite]);

  // Handle default Mozajat based on selected road site
  useEffect(() => {
    if (cashSite.includes('Khanewal')) {
      setCashMozajat('Mauza Durana Langana');
    } else if (cashSite.includes('Mattital') || cashSite.includes('Matttal')) {
      setCashMozajat('Mauza Mattital');
    } else {
      setCashMozajat('Mauza Bosan');
    }
  }, [cashSite]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName || !cnic || !phone) {
      alert('Please fill in required owner details (Name, CNIC, Phone).');
      return;
    }

    const todayStr = new Date().toISOString().split('T')[0];

    if (fileCategoryType === 'Installment') {
      const sizeDetails = PLOT_SIZE_CONFIG[installmentSize];
      const newInstFile: InstallmentFile = {
        id: `inst-${Date.now()}`,
        fileNo: installmentFileNo.trim() || `WPD-${installmentSize}-${Math.floor(100 + Math.random() * 900)}`,
        membershipNo: membershipNo.trim() || `MEM-${Math.floor(1000 + Math.random() * 9000)}`,
        category: installmentCategory,
        size: installmentSize,
        bookingDate: todayStr,
        totalPrice: 0, // Not managing file price as instructed
        downPayment: 0,
        installmentCount: 0,
        installmentFrequency: 'Quarterly',
        status: 'Active',
        currentOwner: {
          fullName: fullName.trim(),
          fatherOrHusbandName: fatherOrHusbandName.trim() || 'N/A',
          cnic: cnic.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: 'Multan',
          nomineeName: nomineeName.trim() || 'Next of Kin',
          nomineeRelation: nomineeRelation,
        },
        installments: [],
        transferHistory: [],
        notes: 'Registered via WECHS Phase III Add File Module',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      onSaveInstallment(newInstFile);
    } else {
      const sizeDetails = PLOT_SIZE_CONFIG[cashSizeDesc];
      const newCashFile: CashFile = {
        id: `cash-${Date.now()}`,
        fileNo: cashFileNo.trim() || `CF-BOS-${Math.floor(100 + Math.random() * 900)}`,
        site: cashSite,
        mozajat: cashMozajat.trim() || 'Mauza Bosan',
        khasraNo: khasraNo.trim(),
        marlas: sizeDetails.marlas,
        sizeDescription: `${sizeDetails.marlas} Marla (${sizeDetails.title})`,
        dimensions: sizeDetails.typicalDimensions,
        totalCashPrice: 0, // Not managing file price as instructed
        tokenOrBayanaPaid: 0,
        remainingCashPayable: 0,
        bookingDate: todayStr,
        receiptNo: `REC-CASH-${Math.floor(10000 + Math.random() * 90000)}`,
        paymentMethod: 'Cash',
        status: 'Complete',
        registryIntiqalStatus: 'Registered / Intiqal Complete',
        possessionStatus: 'Demarcated',
        currentOwner: {
          fullName: fullName.trim(),
          fatherOrHusbandName: fatherOrHusbandName.trim() || 'N/A',
          cnic: cnic.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: 'Multan',
          nomineeName: nomineeName.trim() || 'Next of Kin',
          nomineeRelation: nomineeRelation,
        },
        transferHistory: [],
        notes: 'Registered via WECHS Phase III Add File Module',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      onSaveCash(newCashFile);
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      {/* Top Breadcrumb & Return Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <button 
            type="button" 
            onClick={onBack}
            className="hover:text-[#3d5a80] font-semibold transition"
          >
            Dashboard
          </button>
          <span>/</span>
          <button 
            type="button" 
            onClick={onBack}
            className="hover:text-[#3d5a80] font-semibold transition"
          >
            Files List
          </button>
          <span>/</span>
          <span className="font-bold text-[#3d5a80]">Add File Form</span>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Files List
        </button>
      </div>

      {/* Official Society Header Card with Prominent Emblem */}
      <div className="bg-gradient-to-r from-[#293241] via-[#293241] to-[#3d5a80] text-white rounded-2xl p-6 sm:p-7 shadow-md relative overflow-hidden border border-[#3d5a80]">
        <div className="absolute right-0 top-0 w-96 h-full bg-radial from-white/5 to-transparent pointer-events-none" />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 relative z-10">
          <div className="flex items-center gap-5">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white p-2 shadow-xl shrink-0 border-2 border-[#98c1d9] flex items-center justify-center transition-transform hover:scale-105">
              <img
                src="/assets/aistudio/PHASE-III_logo_f401bc18.png"
                alt="W.E.C.H.S. Multan Phase-III Official Emblem"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] font-black bg-[#ee6c4d] text-white uppercase tracking-widest mb-1 shadow-xs">
                Official Society Master Register
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Add New File Registration
              </h1>
              <p className="text-xs text-[#e0fbfc] mt-1 max-w-xl leading-relaxed">
                Wapda Employees Cooperative Housing Society (W.E.C.H.S.) Multan Phase-III. Register official quota allotment or cash road file.
              </p>
            </div>
          </div>

          <div className="sm:text-right shrink-0">
            <div className="text-[11px] font-semibold text-[#98c1d9]">Operator</div>
            <div className="text-sm font-bold text-white">{currentUser.name}</div>
            <div className="text-[10px] text-[#e0fbfc] font-mono">Role: {currentUser.role}</div>
          </div>
        </div>
      </div>

      {/* Fixed Transfer Fee Policy Notice */}
      <div className="bg-[#e0fbfc] border border-[#98c1d9] rounded-xl p-4 flex items-start gap-3 shadow-xs">
        <ShieldCheck className="w-5 h-5 text-[#3d5a80] shrink-0 mt-0.5" />
        <div className="text-xs text-[#293241] leading-relaxed">
          <strong className="font-bold text-[#3d5a80]">Official Fee Policy: </strong>
          The society manages property transfers at a <strong>fixed transfer fee of Rs. 10,000</strong> per deed. File purchase prices and installment schedules are maintained separately in official banking scrolls and not required in this registration stage.
        </div>
      </div>

      {/* Main Registration Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: File Category & Quota Selection */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#0B256B] text-white flex items-center justify-center text-xs font-bold">
                1
              </span>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Select File Classification &amp; Location
              </h2>
            </div>
            <span className="text-xs font-semibold text-[#0B256B] bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
              {fileCategoryType === 'Installment' ? 'Installment Quota File' : 'Cash Road Site File'}
            </span>
          </div>

          {/* Master Category Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              File Category <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFileCategoryType('Installment')}
                className={`p-4 rounded-xl border text-left transition flex items-start gap-3 ${
                  fileCategoryType === 'Installment'
                    ? 'border-[#0B256B] bg-blue-50/60 ring-2 ring-[#0B256B]/20'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className={`p-2.5 rounded-lg ${fileCategoryType === 'Installment' ? 'bg-[#0B256B] text-white' : 'bg-slate-100 text-slate-600'}`}>
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">Installment File</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Wapda, Mapco, Govt, General Public Quotas • Sizes A20, B10, C7, D5
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFileCategoryType('Cash')}
                className={`p-4 rounded-xl border text-left transition flex items-start gap-3 ${
                  fileCategoryType === 'Cash'
                    ? 'border-[#0B256B] bg-blue-50/60 ring-2 ring-[#0B256B]/20'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className={`p-2.5 rounded-lg ${fileCategoryType === 'Cash' ? 'bg-[#0B256B] text-white' : 'bg-slate-100 text-slate-600'}`}>
                  <Banknote className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">Cash File</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Khanewal Road, Mattital Road, Bosan Road • Mozajat Revenue Lands
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Conditional Fields: INSTALLMENT FILE */}
          {fileCategoryType === 'Installment' && (
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="text-xs font-bold text-[#0B256B] uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#0B256B]" />
                Installment File Specifications: Quota &amp; Size
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Dropdown 1: Quota Category */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Quota Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={installmentCategory}
                    onChange={(e) => setInstallmentCategory(e.target.value as InstallmentCategory)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                  >
                    <option value="Wapda">Wapda (Water &amp; Power Dev. Authority)</option>
                    <option value="Mapco">Mapco (Multan Electric Power Co)</option>
                    <option value="Govt">Govt (Government Employees)</option>
                    <option value="General Public">General Public (Open Public)</option>
                  </select>
                </div>

                {/* Dropdown 2: Plot Size */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Plot Size <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={installmentSize}
                    onChange={(e) => setInstallmentSize(e.target.value as PlotSize)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                  >
                    <option value="A20">A20 — 1 Kanal (20 Marla, 50x90)</option>
                    <option value="B10">B10 — 10 Marla (35x65)</option>
                    <option value="C7">C7 — 7 Marla (30x52.5)</option>
                    <option value="D5">D5 — 5 Marla (25x45)</option>
                  </select>
                </div>

                {/* Auto-suggested File No */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    File No <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={installmentFileNo}
                    onChange={(e) => setInstallmentFileNo(e.target.value)}
                    placeholder="e.g. WPD-A20-0145"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                    required
                  />
                </div>

                {/* Membership No */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Membership / Reg No <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={membershipNo}
                    onChange={(e) => setMembershipNo(e.target.value)}
                    placeholder="e.g. MEM-WPD-1482"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* Conditional Fields: CASH FILE */}
          {fileCategoryType === 'Cash' && (
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="text-xs font-bold text-[#0B256B] uppercase tracking-wider flex items-center gap-1.5">
                <Banknote className="w-4 h-4 text-[#0B256B]" />
                Cash File Specifications: Site &amp; Mozajat
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Dropdown 1: Road Site */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Road Site Location <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={cashSite}
                    onChange={(e) => setCashSite(e.target.value as CashFileSite)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                  >
                    <option value="Khanewal Road">Khanewal Road</option>
                    <option value="Mattital Road">Mattital Road</option>
                    <option value="Bosan Road">Bosan Road</option>
                  </select>
                </div>

                {/* Dropdown 2: Mozajat */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mozajat (Revenue Mauza) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={cashMozajat}
                    onChange={(e) => setCashMozajat(e.target.value)}
                    placeholder="e.g. Mauza Bosan, Mauza Durana"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                    required
                  />
                </div>

                {/* Dropdown 3: Size */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Plot Size <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={cashSizeDesc}
                    onChange={(e) => setCashSizeDesc(e.target.value as PlotSize)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                  >
                    <option value="A20">A20 — 1 Kanal (20 Marla)</option>
                    <option value="B10">B10 — 10 Marla</option>
                    <option value="C7">C7 — 7 Marla</option>
                    <option value="D5">D5 — 5 Marla</option>
                  </select>
                </div>

                {/* Khasra No & File No */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Cash File No <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={cashFileNo}
                    onChange={(e) => setCashFileNo(e.target.value)}
                    placeholder="e.g. CF-BOS-049"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Khasra / Khewat Number (Revenue Record)
                  </label>
                  <input
                    type="text"
                    value={khasraNo}
                    onChange={(e) => setKhasraNo(e.target.value)}
                    placeholder="e.g. 214/14/2"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono text-slate-800"
                  />
                </div>
                <div className="flex items-center gap-2 pt-5 text-xs text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Immediate registry / intiqal eligible for possession upon transfer</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Step 2: Allottee / Owner Particulars */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <span className="w-6 h-6 rounded-full bg-[#0B256B] text-white flex items-center justify-center text-xs font-bold">
              2
            </span>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Allottee / Registered Owner Particulars
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Muhammad Aslam"
                className="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Father or Husband Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={fatherOrHusbandName}
                onChange={(e) => setFatherOrHusbandName(e.target.value)}
                placeholder="e.g. Haji Abdul Rasheed"
                className="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                CNIC (National ID Card No) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={cnic}
                onChange={(e) => setCnic(e.target.value)}
                placeholder="36302-XXXXXXX-X"
                className="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mobile Phone No (For SMS Dispatch) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0300-XXXXXXX"
                className="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-300 bg-white font-mono text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Permanent Residential Address <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House #, Street, Colony, City"
                className="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                required
              />
            </div>
          </div>
        </div>

        {/* Step 3: Nominee / Next of Kin */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <span className="w-6 h-6 rounded-full bg-[#0B256B] text-white flex items-center justify-center text-xs font-bold">
              3
            </span>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Nominee / Next of Kin Information
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nominee Full Name
              </label>
              <input
                type="text"
                value={nomineeName}
                onChange={(e) => setNomineeName(e.target.value)}
                placeholder="e.g. Tariq Mehmood"
                className="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Relationship with Allottee
              </label>
              <select
                value={nomineeRelation}
                onChange={(e) => setNomineeRelation(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-300 bg-white font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
              >
                <option value="Son">Son</option>
                <option value="Daughter">Daughter</option>
                <option value="Wife">Wife</option>
                <option value="Husband">Husband</option>
                <option value="Brother">Brother</option>
                <option value="Sister">Sister</option>
                <option value="Mother">Mother</option>
                <option value="Father">Father</option>
              </select>
            </div>
          </div>
        </div>

        {/* Bottom Submission Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>File will be registered in Multan Phase-III master records. Ready for transfer anytime.</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onBack}
              className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#3d5a80] hover:bg-[#293241] text-white text-xs font-bold shadow-md transition"
            >
              <Save className="w-4 h-4" />
              Save &amp; Register File
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
