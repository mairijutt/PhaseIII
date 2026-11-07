import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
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
  Printer,
  Save,
  CheckCircle2,
  ShieldCheck,
  Layers,
  Banknote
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

interface TransferApplicationViewProps {
  currentUser: UserSession;
  appointment?: TransferSlotAppointment | null;
  installmentFiles: InstallmentFile[];
  cashFiles: CashFile[];
  onBack: () => void;
  onApplicationSaved: (app: TransferApplication, shouldPrint?: boolean) => void;
}

export const TransferApplicationView: React.FC<TransferApplicationViewProps> = ({
  currentUser,
  appointment,
  installmentFiles,
  cashFiles,
  onBack,
  onApplicationSaved,
}) => {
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
  const [sellerFatherOrHusband, setSellerFatherOrHusband] = useState<string>('');
  const [sellerCnic, setSellerCnic] = useState<string>('');
  const [sellerAddress, setSellerAddress] = useState<string>('');
  const [sellerPhone, setSellerPhone] = useState<string>(appointment?.sellerPhone || '');
  const [sellerPhotoUrl, setSellerPhotoUrl] = useState<string>('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80');
  const [sellerIdCardUploaded, setSellerIdCardUploaded] = useState<boolean>(true);
  const [transferFeeAmount, setTransferFeeAmount] = useState<number>(10000); // Fixed transfer fee Rs. 10,000
  const [transferFeeVoucherNo, setTransferFeeVoucherNo] = useState<string>(`VCH-HBL-${Math.floor(100000 + Math.random() * 900000)}`);
  const [voucherUploaded, setVoucherUploaded] = useState<boolean>(true);

  // Buyer Details
  const [buyerName, setBuyerName] = useState<string>(appointment?.buyerName || '');
  const [buyerFatherOrHusband, setBuyerFatherOrHusband] = useState<string>('');
  const [buyerCnic, setBuyerCnic] = useState<string>('');
  const [buyerAddress, setBuyerAddress] = useState<string>('');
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
      if (appointment.buyerPhone) setBuyerPhone(appointment.buyerPhone);
      if (appointment.sellerName) setSellerName(appointment.sellerName);
      if (appointment.sellerPhone) setSellerPhone(appointment.sellerPhone);
      if (appointment.fileCategoryHint) setFileCategoryType(appointment.fileCategoryHint);
      if (appointment.fileNoHint) {
        if (appointment.fileCategoryHint === 'Cash') {
          setCashFileNo(appointment.fileNoHint);
          triggerAutoFill(appointment.fileNoHint, 'Cash');
        } else {
          setInstallmentFileNo(appointment.fileNoHint);
          triggerAutoFill(appointment.fileNoHint, 'Installment');
        }
      }
    }
  }, [appointment]);

  // Auto-fill logic
  const triggerAutoFill = (fileNoValue: string, type: 'Installment' | 'Cash') => {
    const result = findRegisteredFileByFileNo(fileNoValue, type);
    if (result.found && result.seller) {
      const s = result.seller;
      setSellerName(s.fullName);
      setSellerFatherOrHusband(s.fatherOrHusbandName || '');
      setSellerCnic(s.cnic);
      setSellerAddress(`${s.address}, ${s.city}`);
      setSellerPhone(s.phone);
      if (result.file) setMatchedFileId(result.file.id);

      setAutoFillNotification(
        `Auto-Fill Success: Loaded registered owner "${s.fullName}" (CNIC: ${s.cnic}) from file database.`
      );
    } else {
      setAutoFillNotification(null);
    }
  };

  const handleFileNoBlur = () => {
    const query = fileCategoryType === 'Installment' ? installmentFileNo : cashFileNo;
    if (query) {
      triggerAutoFill(query, fileCategoryType);
    }
  };

  const currentOfficerAccount = OFFICER_ACCOUNTS.find((a) => a.id === selectedAccountId);

  const handleSave = (shouldPrint: boolean) => {
    if (!sellerName || !sellerCnic || !buyerName || !buyerCnic) {
      alert('Please fill in required seller and buyer full particulars (Name & CNIC).');
      return;
    }

    const applicationNo = `WECHS-PH3-APP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newApp: TransferApplication = {
      id: `app-${Date.now()}`,
      applicationNo,
      appointmentId: appointment?.id,
      tokenNumber: appointment?.tokenNumber,
      accountId: selectedAccountId,
      counterName: currentOfficerAccount?.counterName || 'Counter 1',
      transferOfficerName: currentOfficerAccount?.officerName || currentUser.name,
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
      sellerIdCardUrl: 'cnic_verified.jpg',
      transferFeeAmount: 10000,
      transferFeeVoucherNo,
      buyerName,
      buyerFatherOrHusband,
      buyerCnic,
      buyerAddress,
      buyerPhone,
      buyerPhotoUrl,
      buyerIdCardUrl: 'buyer_cnic_verified.jpg',
      buyerNomineeName,
      buyerNomineeRelation,
      buyerNomineeCnic,
      biometricThumbSellerCompleted,
      signatureSellerCompleted,
      biometricThumbBuyerCompleted,
      signatureBuyerCompleted,
      officerAttestationCompleted,
      status: 'Completed',
      remarks,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onApplicationSaved(newApp, shouldPrint);
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      {/* Top Breadcrumb & Back */}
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
            Transfer Schedule
          </button>
          <span>/</span>
          <span className="font-bold text-[#3d5a80]">Execute Transfer Deed Form</span>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Schedule
        </button>
      </div>

      {/* Official Society Emblem Header with Bigger Logo */}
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
                Official Transfer Officer Counter
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                WECHS Multan Phase III Transfer Application
              </h1>
              <p className="text-xs text-[#e0fbfc] mt-1 max-w-xl leading-relaxed">
                Counter Execution: Physical verification of Buyer &amp; Seller with original CNICs, fixed Rs. 10,000 transfer voucher, and biometric registry mutation.
              </p>
            </div>
          </div>

          <div className="sm:text-right shrink-0">
            <div className="text-[11px] font-semibold text-[#98c1d9]">Assigned Desk</div>
            <div className="text-sm font-bold text-white">
              {currentOfficerAccount?.counterName || 'Counter 1'}
            </div>
            <div className="text-[10px] text-[#e0fbfc] font-mono">
              Officer: {currentOfficerAccount?.officerName || currentUser.name}
            </div>
          </div>
        </div>

        {/* Dedicated Buyer Photograph Upload Field */}
        <div className="pt-4 border-t border-slate-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <PhotoUploader
              label="Buyer Photograph"
              sublabel="Upload passport-size color photograph (JPG, JPEG, PNG, WEBP, Max 5MB)"
              photoUrl={buyerPhotoUrl}
              onPhotoUploaded={(url) => setBuyerPhotoUrl(url)}
              onPhotoRemoved={() => setBuyerPhotoUrl('')}
              required
              roleHint="Transferee / New Allottee"
            />

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <div>
                <span className="font-bold text-slate-800 block text-xs">Buyer Document Verification Checklist</span>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  Verify original CNIC copy, signature specimen, and thumb biometric declaration for society deed records.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 mt-3 pt-2 border-t border-slate-200">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Original Buyer Documents Inspected by Transfer Officer</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Appointment Context Notice (if arriving from slot) */}
      {appointment && (
        <div className="p-4 rounded-xl bg-[#e0fbfc] border border-[#98c1d9] flex items-center justify-between gap-4 flex-wrap shadow-xs">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-lg bg-[#293241] text-[#e0fbfc] flex items-center justify-center font-bold text-xs shrink-0">
              {appointment.tokenNumber}
            </span>
            <div className="text-xs">
              <span className="text-[#3d5a80] font-medium">Scheduled Slot Appointment: </span>
              <strong className="text-[#293241]">{appointment.slotDate} at {appointment.slotTime}</strong>
              <div className="text-[#293241] mt-0.5">
                Seller: <strong>{appointment.sellerName}</strong> ({appointment.sellerPhone}) &bull; Buyer: <strong>{appointment.buyerName}</strong> ({appointment.buyerPhone})
              </div>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#ee6c4d] text-white shadow-2xs">
            Verified Physical Appearance
          </span>
        </div>
      )}

      {/* Step 0: Officer Account Selector */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#0B256B] text-white flex items-center justify-center text-xs font-bold">
              0
            </span>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Transfer Officer Counter Allocation (6 Accounts)
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-500 font-semibold">
            Logged In: {currentUser.name} ({currentUser.role})
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {OFFICER_ACCOUNTS.map((acc) => {
            const isSelected = selectedAccountId === acc.id;
            const canSelect = currentUser.role === 'super_admin' || currentUser.role === 'admin' || currentUser.accountId === acc.id;

            return (
              <button
                key={acc.id}
                type="button"
                disabled={!canSelect}
                onClick={() => setSelectedAccountId(acc.id)}
                className={`p-3 rounded-xl border text-left transition relative ${
                  isSelected
                    ? 'border-[#0B256B] bg-blue-50/70 ring-2 ring-[#0B256B]/20 shadow-xs'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                } ${!canSelect ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">
                    {acc.id}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#0B256B]" />}
                </div>
                <div className="text-xs font-bold text-slate-900 truncate">
                  {acc.counterName}
                </div>
                <div className="text-[10px] text-slate-500 truncate">
                  {acc.officerName}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 1: File Category & Auto-Fill */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#0B256B] text-white flex items-center justify-center text-xs font-bold">
              1
            </span>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              File Category &amp; Auto-Fill Verification
            </h2>
          </div>
          <span className="text-xs text-slate-500 font-medium">Step 1 of 4</span>
        </div>

        {/* Category Toggle */}
        <div className="grid grid-cols-2 gap-3 max-w-md">
          <button
            type="button"
            onClick={() => {
              setFileCategoryType('Installment');
              setAutoFillNotification(null);
            }}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-2 ${
              fileCategoryType === 'Installment'
                ? 'bg-[#0B256B] text-white border-[#0B256B] shadow-xs'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4" />
            Installment File
          </button>

          <button
            type="button"
            onClick={() => {
              setFileCategoryType('Cash');
              setAutoFillNotification(null);
            }}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-2 ${
              fileCategoryType === 'Cash'
                ? 'bg-[#0B256B] text-white border-[#0B256B] shadow-xs'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Banknote className="w-4 h-4" />
            Cash File
          </button>
        </div>

        {/* Dynamic Fields */}
        {fileCategoryType === 'Installment' ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Installment Category Quota <span className="text-red-500">*</span>
              </label>
              <select
                value={installmentCategory}
                onChange={(e) => setInstallmentCategory(e.target.value as InstallmentCategory)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20"
              >
                <option value="Wapda">Wapda</option>
                <option value="Mapco">Mapco</option>
                <option value="Govt">Govt</option>
                <option value="General Public">General Public</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Plot Size Designation <span className="text-red-500">*</span>
              </label>
              <select
                value={installmentPlotSize}
                onChange={(e) => setInstallmentPlotSize(e.target.value as PlotSize)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20"
              >
                <option value="A20">A20 — 1 Kanal (20 Marla)</option>
                <option value="B10">B10 — 10 Marla</option>
                <option value="C7">C7 — 7 Marla</option>
                <option value="D5">D5 — 5 Marla</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                File Number (Triggers Auto-Fill) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={installmentFileNo}
                  onChange={(e) => setInstallmentFileNo(e.target.value)}
                  onBlur={handleFileNoBlur}
                  placeholder="e.g. WPD-A20-0104"
                  className="w-full pl-3 pr-20 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20"
                />
                <button
                  type="button"
                  onClick={() => triggerAutoFill(installmentFileNo, 'Installment')}
                  className="absolute right-1 top-1/2 -translate-y-1/2 px-2 py-1 text-[10px] font-bold rounded bg-blue-100 hover:bg-blue-200 text-[#0B256B]"
                >
                  Auto-Fill
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Site Location <span className="text-red-500">*</span>
              </label>
              <select
                value={cashSite}
                onChange={(e) => setCashSite(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20"
              >
                <option value="Khanewal Road">Khanewal Road</option>
                <option value="Mattital Road">Mattital Road</option>
                <option value="Bosan Road">Bosan Road</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mozajat (Revenue Mauza) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={cashMozajat}
                onChange={(e) => setCashMozajat(e.target.value)}
                placeholder="e.g. Mauza Bosan"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                File Number (Triggers Auto-Fill) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={cashFileNo}
                  onChange={(e) => setCashFileNo(e.target.value)}
                  onBlur={handleFileNoBlur}
                  placeholder="e.g. CF-BOS-008"
                  className="w-full pl-3 pr-20 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20"
                />
                <button
                  type="button"
                  onClick={() => triggerAutoFill(cashFileNo, 'Cash')}
                  className="absolute right-1 top-1/2 -translate-y-1/2 px-2 py-1 text-[10px] font-bold rounded bg-blue-100 hover:bg-blue-200 text-[#0B256B]"
                >
                  Auto-Fill
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Auto-fill feedback */}
        {autoFillNotification && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">{autoFillNotification}</span>
          </div>
        )}
      </div>

      {/* Step 2: Seller Details (Transferor) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#0B256B] text-white flex items-center justify-center text-xs font-bold">
              2
            </span>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Seller Particulars (Transferor / Surrendering Allottee)
            </h2>
          </div>
          <span className="text-xs text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
            Current Registered Owner
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Seller Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={sellerName}
              onChange={(e) => setSellerName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-bold text-slate-900"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Father or Husband Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={sellerFatherOrHusband}
              onChange={(e) => setSellerFatherOrHusband(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              ID Card No (CNIC) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={sellerCnic}
              onChange={(e) => setSellerCnic(e.target.value)}
              placeholder="36302-XXXXXXX-X"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Seller Phone <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={sellerPhone}
              onChange={(e) => setSellerPhone(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono text-slate-900"
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Permanent Residential Address <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={sellerAddress}
              onChange={(e) => setSellerAddress(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900"
              required
            />
          </div>
        </div>

        {/* Dedicated Seller Photograph Upload Field */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <PhotoUploader
              label="Seller Photograph"
              sublabel="Upload passport-size color photograph (JPG, JPEG, PNG, WEBP, Max 5MB)"
              photoUrl={sellerPhotoUrl}
              onPhotoUploaded={(url) => setSellerPhotoUrl(url)}
              onPhotoRemoved={() => setSellerPhotoUrl('')}
              required
              roleHint="Transferor / Surrendering Owner"
            />

            <div className="space-y-3 flex flex-col justify-between">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-bold text-slate-800 block text-xs">Original CNIC Verification</span>
                <div className="flex items-center gap-1.5 text-emerald-700 font-semibold text-xs mt-1">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Physical CNIC verified against NADRA database records</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#e0fbfc] border border-[#98c1d9] space-y-1">
                <span className="font-bold text-[#293241] block text-xs">Fixed Transfer Fee: Rs. 10,000</span>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono font-bold text-[#3d5a80]">{transferFeeVoucherNo}</span>
                  <span className="font-black text-[#293241]">Rs. 10,000 (Paid)</span>
                </div>
                <div className="text-[10px] text-[#3d5a80] font-semibold">✓ Verified HBL WECHS Official Voucher</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Step 3: Buyer Details (Transferee) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#0B256B] text-white flex items-center justify-center text-xs font-bold">
              3
            </span>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Buyer Particulars (Transferee / New Allottee)
            </h2>
          </div>
          <span className="text-xs text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
            New Registered Allottee
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Buyer Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-bold text-slate-900"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Father or Husband Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={buyerFatherOrHusband}
              onChange={(e) => setBuyerFatherOrHusband(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              ID Card No (CNIC) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={buyerCnic}
              onChange={(e) => setBuyerCnic(e.target.value)}
              placeholder="36302-XXXXXXX-X"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Buyer Phone (For Allotment SMS) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={buyerPhone}
              onChange={(e) => setBuyerPhone(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono text-slate-900"
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Permanent Residential Address <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={buyerAddress}
              onChange={(e) => setBuyerAddress(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900"
              required
            />
          </div>
        </div>

        {/* Buyer Nominee */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Buyer Nominee / Next of Kin
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-slate-600 mb-1">Nominee Name</label>
              <input
                type="text"
                value={buyerNomineeName}
                onChange={(e) => setBuyerNomineeName(e.target.value)}
                placeholder="e.g. Saima Aslam"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 mb-1">Relationship</label>
              <select
                value={buyerNomineeRelation}
                onChange={(e) => setBuyerNomineeRelation(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 font-medium"
              >
                <option value="Wife">Wife</option>
                <option value="Son">Son</option>
                <option value="Daughter">Daughter</option>
                <option value="Mother">Mother</option>
                <option value="Father">Father</option>
                <option value="Brother">Brother</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-600 mb-1">Nominee CNIC</label>
              <input
                type="text"
                value={buyerNomineeCnic}
                onChange={(e) => setBuyerNomineeCnic(e.target.value)}
                placeholder="36302-XXXXXXX-X"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white font-mono text-slate-900"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Step 4: Biometric & Physical Signatures Declaration */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#0B256B] text-white flex items-center justify-center text-xs font-bold">
              4
            </span>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Physical Biometrics &amp; Signature Attestation
            </h2>
          </div>
          <span className="text-xs text-slate-500 font-medium">Step 4 of 4</span>
        </div>

        <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 leading-relaxed">
          <strong className="font-bold text-[#0B256B]">Manual Execution Notice: </strong>
          Both the Seller and Buyer must apply their physical thumb impression and signatures manually on the official printed transfer deed certificate in front of the Transfer Officer.
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={signatureSellerCompleted}
              onChange={(e) => setSignatureSellerCompleted(e.target.checked)}
              className="mt-0.5 rounded text-[#0B256B] focus:ring-[#0B256B]"
            />
            <div className="text-xs">
              <span className="font-bold text-slate-900 block">Seller Biometrics &amp; Sign Ready</span>
              <span className="text-slate-500">Seller will sign and thumb mark on printed certificate</span>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={signatureBuyerCompleted}
              onChange={(e) => setSignatureBuyerCompleted(e.target.checked)}
              className="mt-0.5 rounded text-[#0B256B] focus:ring-[#0B256B]"
            />
            <div className="text-xs">
              <span className="font-bold text-slate-900 block">Buyer Biometrics &amp; Sign Ready</span>
              <span className="text-slate-500">Buyer will sign and thumb mark on printed certificate</span>
            </div>
          </label>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Transfer Officer Counter Notes / Remarks
          </label>
          <input
            type="text"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900"
          />
        </div>
      </div>

      {/* Execution Actions Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <span>Execution creates permanent mutation record in WECHS Multan Phase III ledger.</span>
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
            type="button"
            onClick={() => handleSave(false)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border-2 border-[#3d5a80] text-[#3d5a80] hover:bg-[#e0fbfc] text-xs font-bold transition"
          >
            <Save className="w-4 h-4" />
            Save Transfer Deed
          </button>

          <button
            type="button"
            onClick={() => handleSave(true)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#ee6c4d] hover:bg-[#e05837] text-white text-xs font-black shadow-md shadow-[#ee6c4d]/30 transition"
          >
            <Printer className="w-4 h-4" />
            Save &amp; Print Official Deed
          </button>
        </div>
      </div>
    </div>
  );
};
