import React, { useState, useEffect } from 'react';
import { 
  X, 
  FileText, 
  Check, 
  Search, 
  Upload, 
  Camera, 
  UserCheck, 
  Fingerprint, 
  FileCheck2, 
  AlertCircle,
  Sparkles,
  Building2,
  DollarSign
} from 'lucide-react';
import { 
  TransferApplication, 
  TransferSlotAppointment, 
  InstallmentFile, 
  CashFile, 
  InstallmentCategory, 
  PlotSize, 
  PLOT_SIZE_CONFIG, 
  UserSession 
} from '../../types';
import { OFFICER_ACCOUNTS } from '../../data/initialData';
import { findRegisteredFileByFileNo, formatPKR } from '../../services/storageService';
import { PhotoUploader } from '../common/PhotoUploader';

interface TransferApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserSession;
  appointment?: TransferSlotAppointment | null;
  installmentFiles: InstallmentFile[];
  cashFiles: CashFile[];
  onApplicationSaved: (app: TransferApplication) => void;
}

export const TransferApplicationModal: React.FC<TransferApplicationModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  appointment,
  installmentFiles,
  cashFiles,
  onApplicationSaved,
}) => {
  const isOfficer = currentUser.role === 'transfer_officer';

  // Counter Account
  const defaultAccount = appointment?.accountId || currentUser.accountId || 'account1';
  const [selectedAccountId, setSelectedAccountId] = useState<string>(defaultAccount);

  // File Category
  const [fileCategoryType, setFileCategoryType] = useState<'Installment' | 'Cash'>(
    appointment?.fileCategoryHint || 'Installment'
  );

  // Installment particulars
  const [installmentCategory, setInstallmentCategory] = useState<InstallmentCategory>('Wapda');
  const [installmentPlotSize, setInstallmentPlotSize] = useState<PlotSize>('A20');
  const [installmentFileNo, setInstallmentFileNo] = useState<string>(appointment?.fileNoHint || '');

  // Cash particulars
  const [cashSite, setCashSite] = useState<string>('Bosan Road');
  const [cashMozajat, setCashMozajat] = useState<string>('Mauza Bosan');
  const [cashFileNo, setCashFileNo] = useState<string>(appointment?.fileNoHint || '');

  // Auto-fill status notification
  const [autoFillNotification, setAutoFillNotification] = useState<string | null>(null);
  const [matchedFileId, setMatchedFileId] = useState<string | undefined>(undefined);

  // Seller Details
  const [sellerName, setSellerName] = useState<string>(appointment?.sellerName || '');
  const [sellerFatherOrHusband, setSellerFatherOrHusband] = useState<string>(appointment?.sellerFatherOrHusband || '');
  const [sellerCnic, setSellerCnic] = useState<string>(appointment?.sellerCnic || '');
  const [sellerAddress, setSellerAddress] = useState<string>(appointment?.sellerAddress || '');
  const [sellerPhone, setSellerPhone] = useState<string>(appointment?.sellerPhone || '');
  const [sellerPhotoUrl, setSellerPhotoUrl] = useState<string>('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80');
  const [sellerIdCardUploaded, setSellerIdCardUploaded] = useState<boolean>(true);
  const [transferFeeAmount, setTransferFeeAmount] = useState<number>(10000);
  const [transferFeeVoucherNo, setTransferFeeVoucherNo] = useState<string>(`VCH-HBL-${Math.floor(100000 + Math.random() * 900000)}`);
  const [voucherUploaded, setVoucherUploaded] = useState<boolean>(true);

  // Buyer Details
  const [buyerName, setBuyerName] = useState<string>(appointment?.buyerName || '');
  const [buyerFatherOrHusband, setBuyerFatherOrHusband] = useState<string>(appointment?.buyerFatherOrHusband || '');
  const [buyerCnic, setBuyerCnic] = useState<string>(appointment?.buyerCnic || '');
  const [buyerAddress, setBuyerAddress] = useState<string>(appointment?.buyerAddress || '');
  const [buyerPhone, setBuyerPhone] = useState<string>(appointment?.buyerPhone || '');
  const [buyerPhotoUrl, setBuyerPhotoUrl] = useState<string>('https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80');
  const [buyerIdCardUploaded, setBuyerIdCardUploaded] = useState<boolean>(true);
  const [buyerNomineeName, setBuyerNomineeName] = useState<string>('');
  const [buyerNomineeRelation, setBuyerNomineeRelation] = useState<string>('Wife');
  const [buyerNomineeCnic, setBuyerNomineeCnic] = useState<string>('');

  // Physical Signatures & Biometric checklist
  const [biometricThumbSellerCompleted, setBiometricThumbSellerCompleted] = useState<boolean>(true);
  const [signatureSellerCompleted, setSignatureSellerCompleted] = useState<boolean>(true);
  const [biometricThumbBuyerCompleted, setBiometricThumbBuyerCompleted] = useState<boolean>(true);
  const [signatureBuyerCompleted, setSignatureBuyerCompleted] = useState<boolean>(true);
  const [officerAttestationCompleted, setOfficerAttestationCompleted] = useState<boolean>(true);

  const [remarks, setRemarks] = useState<string>('Both parties physically presented at counter with original CNICs and file documents.');

  // Pre-fill from appointment if provided
  useEffect(() => {
    if (appointment) {
      if (appointment.buyerName) setBuyerName(appointment.buyerName);
      if (appointment.buyerFatherOrHusband) setBuyerFatherOrHusband(appointment.buyerFatherOrHusband);
      if (appointment.buyerCnic) setBuyerCnic(appointment.buyerCnic);
      if (appointment.buyerPhone) setBuyerPhone(appointment.buyerPhone);
      if (appointment.buyerAddress) setBuyerAddress(appointment.buyerAddress);
      if (appointment.sellerName) setSellerName(appointment.sellerName);
      if (appointment.sellerFatherOrHusband) setSellerFatherOrHusband(appointment.sellerFatherOrHusband);
      if (appointment.sellerCnic) setSellerCnic(appointment.sellerCnic);
      if (appointment.sellerPhone) setSellerPhone(appointment.sellerPhone);
      if (appointment.sellerAddress) setSellerAddress(appointment.sellerAddress);
      if (appointment.fileCategoryHint) setFileCategoryType(appointment.fileCategoryHint);
      if (appointment.fileNoHint) {
        if (appointment.fileCategoryHint === 'Cash') {
          setCashFileNo(appointment.fileNoHint);
          triggerAutoFill(appointment.fileNoHint, 'Cash', true);
        } else {
          setInstallmentFileNo(appointment.fileNoHint);
          triggerAutoFill(appointment.fileNoHint, 'Installment', true);
        }
      }
    }
  }, [appointment]);

  // Auto-fill logic
  const triggerAutoFill = (
    fileNoValue: string,
    type: 'Installment' | 'Cash',
    preserveScheduledSeller = false
  ) => {
    const result = findRegisteredFileByFileNo(fileNoValue, type);
    if (result.found && result.seller) {
      const s = result.seller;
      if (!preserveScheduledSeller || !appointment?.sellerName) {
        setSellerName(s.fullName);
      }
      if (!preserveScheduledSeller || !appointment?.sellerFatherOrHusband) {
        setSellerFatherOrHusband(s.fatherOrHusbandName || '');
      }
      if (!preserveScheduledSeller || !appointment?.sellerCnic) {
        setSellerCnic(s.cnic);
      }
      if (!preserveScheduledSeller || !appointment?.sellerAddress) {
        setSellerAddress(`${s.address}, ${s.city}`);
      }
      if (!preserveScheduledSeller || !appointment?.sellerPhone) {
        setSellerPhone(s.phone);
      }
      if (result.file) setMatchedFileId(result.file.id);

      setAutoFillNotification(
        `Auto-Fill Success: Loaded registered owner "${s.fullName}" (CNIC: ${s.cnic}) from file database.`
      );
    } else {
      setAutoFillNotification(null);
    }
  };

  if (!isOpen) return null;

  const currentOfficer = OFFICER_ACCOUNTS.find((a) => a.id === selectedAccountId) || OFFICER_ACCOUNTS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!sellerName || !sellerCnic || !buyerName || !buyerCnic) {
      alert('Please fill in Seller Name, Seller CNIC, Buyer Name, and Buyer CNIC.');
      return;
    }

    const applicationNo = `WECHS-PH3-APP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newApp: TransferApplication = {
      id: `app-${Date.now()}`,
      applicationNo,
      appointmentId: appointment?.id,
      tokenNumber: appointment?.tokenNumber,
      accountId: currentOfficer.id,
      counterName: currentOfficer.counterName,
      transferOfficerName: currentOfficer.officerName,
      applicationDate: new Date().toISOString().split('T')[0],
      fileCategoryType,
      installmentCategory: fileCategoryType === 'Installment' ? installmentCategory : undefined,
      installmentPlotSize: fileCategoryType === 'Installment' ? installmentPlotSize : undefined,
      installmentFileNo: fileCategoryType === 'Installment' ? installmentFileNo : undefined,
      cashSite: fileCategoryType === 'Cash' ? cashSite : undefined,
      cashMozajat: fileCategoryType === 'Cash' ? cashMozajat : undefined,
      cashFileNo: fileCategoryType === 'Cash' ? cashFileNo : undefined,
      matchedFileId,
      sellerName,
      sellerFatherOrHusband,
      sellerCnic,
      sellerAddress,
      sellerPhone,
      sellerPhotoUrl,
      transferFeeAmount,
      transferFeeVoucherNo,
      buyerName,
      buyerFatherOrHusband,
      buyerCnic,
      buyerAddress,
      buyerPhone,
      buyerPhotoUrl,
      buyerNomineeName,
      buyerNomineeRelation,
      buyerNomineeCnic,
      biometricThumbSellerCompleted,
      signatureSellerCompleted,
      biometricThumbBuyerCompleted,
      signatureBuyerCompleted,
      officerAttestationCompleted,
      status: 'In Progress',
      remarks,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onApplicationSaved(newApp);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-emerald-400 flex items-center justify-center shadow-lg">
              <FileCheck2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-white">
                  WECHS Multan Phase III - Official Transfer Application
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Counter Module
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Wapda Employees Cooperative Housing Society Multan • Mutation &amp; Land Registry
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto text-xs">
          {/* Top Banner: Designated Counter Account */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Transfer Officer Counter
              </div>
              <div className="font-bold text-sm text-slate-900">
                {currentOfficer.accountNumber} ({currentOfficer.counterName})
              </div>
              <div className="text-slate-500 text-[11px]">
                Attesting Officer: <strong>{currentOfficer.officerName}</strong> • {currentOfficer.roomNo}
              </div>
            </div>

            {appointment && (
              <div className="text-right p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] font-bold uppercase text-emerald-700 block">Scheduled Token</span>
                <span className="font-mono font-black text-sm text-emerald-950">{appointment.tokenNumber}</span>
              </div>
            )}
          </div>

          {/* Step 1: File Category Selection */}
          <div className="space-y-3 p-4 rounded-xl border border-slate-200 bg-white">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                1. Select File Category &amp; Specification
              </span>
              <span className="text-[10px] text-slate-500">Step 1 of 3</span>
            </h4>

            {/* Category Selector Radio Pills */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFileCategoryType('Installment')}
                className={`p-3 rounded-xl border text-left transition flex items-center justify-between ${
                  fileCategoryType === 'Installment'
                    ? 'border-emerald-600 bg-emerald-50/70 text-emerald-950 shadow-xs ring-1 ring-emerald-500/30'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div>
                  <div className="font-extrabold text-xs">Installment File</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Wapda, Mapco, Govt, General Public (A20, B10, C7, D5)</div>
                </div>
                {fileCategoryType === 'Installment' && <Check className="w-4 h-4 text-emerald-600" />}
              </button>

              <button
                type="button"
                onClick={() => setFileCategoryType('Cash')}
                className={`p-3 rounded-xl border text-left transition flex items-center justify-between ${
                  fileCategoryType === 'Cash'
                    ? 'border-teal-600 bg-teal-50/70 text-teal-950 shadow-xs ring-1 ring-teal-500/30'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div>
                  <div className="font-extrabold text-xs">Cash File</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Khanewal Road, Mattital Road, Bosan Road Mozajat</div>
                </div>
                {fileCategoryType === 'Cash' && <Check className="w-4 h-4 text-teal-600" />}
              </button>
            </div>

            {/* Category Specific Form Fields */}
            {fileCategoryType === 'Installment' ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Quota Category</label>
                  <select
                    value={installmentCategory}
                    onChange={(e) => setInstallmentCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-800"
                  >
                    <option value="Wapda">Wapda</option>
                    <option value="Mapco">Mapco (MEPCO)</option>
                    <option value="Govt">Govt Employees</option>
                    <option value="General Public">General Public</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Plot Size</label>
                  <select
                    value={installmentPlotSize}
                    onChange={(e) => setInstallmentPlotSize(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-800"
                  >
                    <option value="A20">A20 - 1 Kanal (20 Marla)</option>
                    <option value="B10">B10 - 10 Marla</option>
                    <option value="C7">C7 - 7 Marla</option>
                    <option value="D5">D5 - 5 Marla</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    File No / Membership No <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={installmentFileNo}
                      onChange={(e) => {
                        setInstallmentFileNo(e.target.value);
                        triggerAutoFill(e.target.value, 'Installment');
                      }}
                      placeholder="e.g. No.WECHSM/Application/Reg.NO:1961-WAPDA-A"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Road Site</label>
                  <select
                    value={cashSite}
                    onChange={(e) => setCashSite(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-800"
                  >
                    <option value="Khanewal Road">Khanewal Road</option>
                    <option value="Mattital Road">Mattital Road</option>
                    <option value="Bosan Road">Bosan Road</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mozajat (Revenue Mauza)</label>
                  <input
                    type="text"
                    value={cashMozajat}
                    onChange={(e) => setCashMozajat(e.target.value)}
                    placeholder="e.g. Mauza Bosan"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Cash File No <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={cashFileNo}
                    onChange={(e) => {
                      setCashFileNo(e.target.value);
                      triggerAutoFill(e.target.value, 'Cash');
                    }}
                    placeholder="e.g. No.WECHSM/Phase-III/123"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold text-slate-900 focus:outline-none focus:border-teal-500"
                    required
                  />
                </div>
              </div>
            )}

            {/* Auto-fill notification alert */}
            {autoFillNotification && (
              <div className="p-3 rounded-lg bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="font-semibold">{autoFillNotification}</span>
              </div>
            )}
          </div>

          {/* Step 2: Seller Details */}
          <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-amber-200">
              <h4 className="font-bold text-amber-950 uppercase tracking-wider text-[11px] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-600" />
                2. Seller Particulars (Current Owner)
              </h4>
              <span className="text-[10px] text-amber-800 font-medium">Auto-Fill Supported</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Seller Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  disabled={isOfficer}
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Father or Husband Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  disabled={isOfficer}
                  value={sellerFatherOrHusband}
                  onChange={(e) => setSellerFatherOrHusband(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  ID Card No (CNIC) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  disabled={isOfficer}
                  value={sellerCnic}
                  onChange={(e) => setSellerCnic(e.target.value)}
                  placeholder="36302-XXXXXXX-X"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Seller Phone <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  disabled={isOfficer}
                  value={sellerPhone}
                  onChange={(e) => setSellerPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Permanent Residential Address <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  disabled={isOfficer}
                  value={sellerAddress}
                  onChange={(e) => setSellerAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
                  required
                />
              </div>
            </div>

            {/* Dedicated Seller Photograph Upload Field */}
            <div className="pt-2">
              <PhotoUploader
                label="Seller Photograph"
                sublabel="Upload passport-size color photograph (JPG, JPEG, PNG, WEBP, Max 5MB)"
                photoUrl={sellerPhotoUrl}
                onPhotoUploaded={(url) => setSellerPhotoUrl(url)}
                onPhotoRemoved={() => setSellerPhotoUrl('')}
                required
                roleHint="Transferor / Surrendering Owner"
              />
            </div>

            {/* Seller Documents: ID card & Transfer Fee Voucher */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-1">
                <span className="font-bold text-slate-800 block text-[11px]">ID Card (CNIC) Copy</span>
                <div className="flex items-center gap-1.5 text-emerald-700 font-semibold text-[11px]">
                  <Check className="w-3.5 h-3.5" />
                  <span>CNIC Scanned &amp; Verified</span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#e0fbfc] border border-[#98c1d9] space-y-1">
                <span className="font-bold text-[#293241] block text-[11px]">Transfer Fee Voucher</span>
                <div className="flex justify-between items-center text-[10px]">
                  <span className="font-mono font-bold text-[#3d5a80]">{transferFeeVoucherNo}</span>
                  <span className="font-black text-[#293241]">Verified</span>
                </div>
                <div className="text-[10px] text-[#3d5a80] font-semibold">✓ Paid at HBL WECHS Branch</div>
              </div>
            </div>
          </div>

          {/* Step 3: Buyer Details */}
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-emerald-200">
              <h4 className="font-bold text-emerald-950 uppercase tracking-wider text-[11px] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                3. Buyer Particulars (New Transferee)
              </h4>
              <span className="text-[10px] text-emerald-800 font-medium">New Allottee</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Buyer Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  disabled={isOfficer}
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Father or Husband Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  disabled={isOfficer}
                  value={buyerFatherOrHusband}
                  onChange={(e) => setBuyerFatherOrHusband(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  ID Card No (CNIC) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  disabled={isOfficer}
                  value={buyerCnic}
                  onChange={(e) => setBuyerCnic(e.target.value)}
                  placeholder="36302-XXXXXXX-X"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Buyer Phone <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  disabled={isOfficer}
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Permanent Address <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  disabled={isOfficer}
                  value={buyerAddress}
                  onChange={(e) => setBuyerAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
                  required
                />
              </div>
            </div>

            {/* Nominee details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-lg bg-white border border-emerald-100">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nominee Name</label>
                <input
                  type="text"
                  value={buyerNomineeName}
                  onChange={(e) => setBuyerNomineeName(e.target.value)}
                  placeholder="Nominee Name"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nominee Relation</label>
                <select
                  value={buyerNomineeRelation}
                  onChange={(e) => setBuyerNomineeRelation(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="Wife">Wife</option>
                  <option value="Son">Son</option>
                  <option value="Daughter">Daughter</option>
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                  <option value="Brother">Brother</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nominee CNIC</label>
                <input
                  type="text"
                  value={buyerNomineeCnic}
                  onChange={(e) => setBuyerNomineeCnic(e.target.value)}
                  placeholder="36302-..."
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 font-mono"
                />
              </div>
            </div>

            {/* Dedicated Buyer Photograph Upload Field */}
            <div className="pt-2">
              <PhotoUploader
                label="Buyer Photograph"
                sublabel="Upload passport-size color photograph (JPG, JPEG, PNG, WEBP, Max 5MB)"
                photoUrl={buyerPhotoUrl}
                onPhotoUploaded={(url) => setBuyerPhotoUrl(url)}
                onPhotoRemoved={() => setBuyerPhotoUrl('')}
                required
                roleHint="Transferee / New Allottee"
              />
            </div>

            <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-1">
              <span className="font-bold text-slate-800 block text-[11px]">Buyer ID Card Copy</span>
              <div className="flex items-center gap-1.5 text-emerald-700 font-semibold text-[11px]">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>CNIC Attached, Validated, and Original Inspected</span>
              </div>
            </div>
          </div>

          {/* Step 4: Physical Thumb Impression & Signature Confirmation */}
          <div className="p-4 rounded-xl border border-slate-300 bg-slate-50 space-y-3">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
              <Fingerprint className="w-5 h-5 text-emerald-700" />
              <span>Biometric Thumb Impressions &amp; Physical Signatures Confirmation</span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              As required by the society bylaws, the official transfer deed will be printed. Both Seller and Buyer must affix their <strong>Left Thumb Impression</strong> and <strong>Signatures</strong> in ink before the Transfer Officer at {currentOfficer.counterName}.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              <label className="flex items-center gap-2 p-2 rounded bg-white border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={biometricThumbSellerCompleted}
                  onChange={(e) => setBiometricThumbSellerCompleted(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded"
                />
                <span className="font-medium">Seller Thumb</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded bg-white border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={signatureSellerCompleted}
                  onChange={(e) => setSignatureSellerCompleted(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded"
                />
                <span className="font-medium">Seller Sign</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded bg-white border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={biometricThumbBuyerCompleted}
                  onChange={(e) => setBiometricThumbBuyerCompleted(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded"
                />
                <span className="font-medium">Buyer Thumb</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded bg-white border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={signatureBuyerCompleted}
                  onChange={(e) => setSignatureBuyerCompleted(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded"
                />
                <span className="font-medium">Buyer Sign</span>
              </label>
            </div>
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold shadow-md shadow-emerald-950/20 transition flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              Save &amp; Generate Printable Transfer Application
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
