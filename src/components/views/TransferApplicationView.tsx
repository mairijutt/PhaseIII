import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Check,
  Upload,
  Fingerprint,
  PenTool,
  Save,
  CheckCircle2,
  ShieldCheck,
  Layers,
  Banknote,
  Lock,
  FileText,
  X,
  Printer,
  Eye
} from 'lucide-react';
import {
  TransferApplication,
  TransferSlotAppointment,
  InstallmentFile,
  CashFile,
  InstallmentCategory,
  PlotSize,
  UserSession
} from '../../types';
import { OFFICER_ACCOUNTS } from '../../data/initialData';
import { findRegisteredFileByFileNo, formatPKR } from '../../services/storageService';
import { WebcamPhotoCapture } from '../common/WebcamPhotoCapture';

interface TransferApplicationViewProps {
  currentUser: UserSession;
  appointment?: TransferSlotAppointment | null;
  existingApplication?: TransferApplication | null;
  installmentFiles: InstallmentFile[];
  cashFiles: CashFile[];
  onBack: () => void;
  onApplicationSaved: (app: TransferApplication, shouldPrint?: boolean) => void;
  onPrintApplication?: (app: TransferApplication) => void;
}

export const TransferApplicationView: React.FC<TransferApplicationViewProps> = ({
  currentUser,
  appointment,
  existingApplication,
  onBack,
  onApplicationSaved,
  onPrintApplication,
}) => {
  const [savedApp, setSavedApp] = useState<TransferApplication | null>(existingApplication || null);

  useEffect(() => {
    setSavedApp(existingApplication || null);
  }, [existingApplication]);

  const isOfficer = currentUser.role === 'transfer_officer';
  const isLocked = Boolean(savedApp?.lockedByOfficer || savedApp?.status === 'Completed' || savedApp?.status === 'Pending Verification');
  const isFileParticularsLocked = isLocked || isOfficer;

  // Counter Account
  const defaultAccount =
    existingApplication?.accountId || appointment?.accountId || currentUser.accountId || 'account1';
  const [selectedAccountId, setSelectedAccountId] = useState<string>(defaultAccount);

  // File Category (pre-filled from schedule, editable by officer when starting transfer)
  const [fileCategoryType, setFileCategoryType] = useState<'Installment' | 'Cash'>(
    existingApplication?.fileCategoryType || appointment?.fileCategoryHint || 'Installment'
  );

  // Installment particulars
  const [installmentCategory, setInstallmentCategory] = useState<InstallmentCategory>(
    existingApplication?.installmentCategory || appointment?.installmentCategoryHint || 'Wapda'
  );
  const [installmentPlotSize, setInstallmentPlotSize] = useState<PlotSize>(
    existingApplication?.installmentPlotSize || appointment?.installmentPlotSizeHint || 'A20'
  );
  const [installmentFileNo, setInstallmentFileNo] = useState<string>(
    existingApplication?.installmentFileNo || appointment?.fileNoHint || ''
  );

  // Cash particulars
  const [cashSite, setCashSite] = useState<string>(
    existingApplication?.cashSite || appointment?.cashSiteHint || 'Bosan Road'
  );
  const [cashMozajat, setCashMozajat] = useState<string>(
    existingApplication?.cashMozajat || appointment?.cashMozajatHint || 'Mauza Bosan'
  );
  const [cashFileNo, setCashFileNo] = useState<string>(
    existingApplication?.cashFileNo || appointment?.fileNoHint || ''
  );

  // Auto-fill status notification
  const [autoFillNotification, setAutoFillNotification] = useState<string | null>(null);
  const [matchedFileId, setMatchedFileId] = useState<string | undefined>(existingApplication?.matchedFileId);

  // Seller Details
  const [sellerName, setSellerName] = useState<string>(
    existingApplication?.sellerName || appointment?.sellerName || ''
  );
  const [sellerFatherOrHusband, setSellerFatherOrHusband] = useState<string>(
    existingApplication?.sellerFatherOrHusband || appointment?.sellerFatherOrHusband || ''
  );
  const [sellerCnic, setSellerCnic] = useState<string>(
    existingApplication?.sellerCnic || appointment?.sellerCnic || ''
  );
  const [sellerAddress, setSellerAddress] = useState<string>(
    existingApplication?.sellerAddress || appointment?.sellerAddress || ''
  );
  const [sellerPhone, setSellerPhone] = useState<string>(
    existingApplication?.sellerPhone || appointment?.sellerPhone || ''
  );
  const [sellerPhotoUrl, setSellerPhotoUrl] = useState<string>(existingApplication?.sellerPhotoUrl || '');

  // Fee, Challan Number, and Challan Upload
  const [transferFeeAmount, setTransferFeeAmount] = useState<number>(
    existingApplication?.transferFeeAmount ?? 10000
  );
  const [transferFeeVoucherNo, setTransferFeeVoucherNo] = useState<string>(
    existingApplication?.transferFeeVoucherNo || ''
  );
  const [transferFeeChallanUrl, setTransferFeeChallanUrl] = useState<string>(
    existingApplication?.transferFeeChallanUrl || ''
  );
  const [transferFeeChallanName, setTransferFeeChallanName] = useState<string>(
    existingApplication?.transferFeeChallanName || ''
  );
  const challanInputRef = useRef<HTMLInputElement>(null);

  // Buyer Details
  const [buyerName, setBuyerName] = useState<string>(
    existingApplication?.buyerName || appointment?.buyerName || ''
  );
  const [buyerFatherOrHusband, setBuyerFatherOrHusband] = useState<string>(
    existingApplication?.buyerFatherOrHusband || appointment?.buyerFatherOrHusband || ''
  );
  const [buyerCnic, setBuyerCnic] = useState<string>(
    existingApplication?.buyerCnic || appointment?.buyerCnic || ''
  );
  const [buyerAddress, setBuyerAddress] = useState<string>(
    existingApplication?.buyerAddress || appointment?.buyerAddress || ''
  );
  const [buyerPhone, setBuyerPhone] = useState<string>(
    existingApplication?.buyerPhone || appointment?.buyerPhone || ''
  );
  const [buyerPhotoUrl, setBuyerPhotoUrl] = useState<string>(existingApplication?.buyerPhotoUrl || '');
  const [buyerNomineeName, setBuyerNomineeName] = useState<string>(
    existingApplication?.buyerNomineeName || ''
  );
  const [buyerNomineeRelation, setBuyerNomineeRelation] = useState<string>(
    existingApplication?.buyerNomineeRelation || 'Wife'
  );
  const [buyerNomineeCnic, setBuyerNomineeCnic] = useState<string>(
    existingApplication?.buyerNomineeCnic || ''
  );

  // Physical Biometrics & Signature Attestation (4 mandatory sections — non-uncheckable by officer)
  const biometricThumbSellerCompleted = existingApplication?.biometricThumbSellerCompleted ?? true;
  const signatureSellerCompleted = existingApplication?.signatureSellerCompleted ?? true;
  const biometricThumbBuyerCompleted = existingApplication?.biometricThumbBuyerCompleted ?? true;
  const signatureBuyerCompleted = existingApplication?.signatureBuyerCompleted ?? true;

  const [remarks, setRemarks] = useState<string>(
    existingApplication?.remarks ||
      'Both parties physically presented at counter with original CNICs and file documents.'
  );

  // Pre-fill from appointment if starting a fresh application
  useEffect(() => {
    if (existingApplication) return;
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
      if (appointment.installmentCategoryHint) setInstallmentCategory(appointment.installmentCategoryHint);
      if (appointment.installmentPlotSizeHint) setInstallmentPlotSize(appointment.installmentPlotSizeHint);
      if (appointment.cashSiteHint) setCashSite(appointment.cashSiteHint);
      if (appointment.cashMozajatHint) setCashMozajat(appointment.cashMozajatHint);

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
  }, [appointment, existingApplication]);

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
      if (result.file) {
        setMatchedFileId(result.file.id);
        if (type === 'Installment' && 'category' in result.file) {
          setInstallmentCategory(result.file.category);
          setInstallmentPlotSize(result.file.size);
        } else if (type === 'Cash' && 'site' in result.file) {
          setCashSite(result.file.site);
          setCashMozajat(result.file.mozajat);
        }
      }

      setAutoFillNotification(
        `Auto-Fill Success: Loaded registered owner "${s.fullName}" (CNIC: ${s.cnic}) from file database.`
      );
    } else {
      setMatchedFileId(undefined);
      setAutoFillNotification(null);
    }
  };

  const handleFileNoBlur = () => {
    if (isLocked) return;
    const query = fileCategoryType === 'Installment' ? installmentFileNo : cashFileNo;
    if (query) {
      triggerAutoFill(query, fileCategoryType);
    }
  };

  const handleChallanUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Challan file must be smaller than 5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (dataUrl) {
        setTransferFeeChallanUrl(dataUrl);
        setTransferFeeChallanName(file.name);
      }
    };
    reader.readAsDataURL(file);
    if (challanInputRef.current) challanInputRef.current.value = '';
  };

  const currentOfficerAccount = OFFICER_ACCOUNTS.find((a) => a.id === selectedAccountId);
  const visibleOfficerAccounts =
    currentUser.role === 'transfer_officer'
      ? OFFICER_ACCOUNTS.filter((a) => a.id === (currentUser.accountId || selectedAccountId))
      : OFFICER_ACCOUNTS;

  const handleSave = () => {
    if (isLocked) return;

    if (!sellerName.trim() || !sellerCnic.trim() || !buyerName.trim() || !buyerCnic.trim()) {
      alert('Please fill in required Seller and Buyer particulars (Full Name & CNIC).');
      return;
    }

    if (!transferFeeVoucherNo.trim()) {
      alert('Please enter the Transfer Fee Challan Number.');
      return;
    }

    if (transferFeeAmount <= 0) {
      alert('Please enter a valid Transfer Fee Amount.');
      return;
    }

    const now = new Date().toISOString();
    const applicationNo = `WECHS-PH3-APP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newApp: TransferApplication = {
      id: `app-${Date.now()}`,
      applicationNo,
      appointmentId: appointment?.id,
      tokenNumber: appointment?.tokenNumber,
      accountId: selectedAccountId,
      counterName: currentOfficerAccount?.counterName || 'Counter A - Desk 1',
      transferOfficerName: currentOfficerAccount?.officerName || currentUser.name,
      applicationDate: now.split('T')[0],
      fileCategoryType,
      installmentCategory: fileCategoryType === 'Installment' ? installmentCategory : undefined,
      installmentPlotSize: fileCategoryType === 'Installment' ? installmentPlotSize : undefined,
      installmentFileNo: fileCategoryType === 'Installment' ? installmentFileNo : undefined,
      cashSite: fileCategoryType === 'Cash' ? cashSite : undefined,
      cashMozajat: fileCategoryType === 'Cash' ? cashMozajat : undefined,
      cashFileNo: fileCategoryType === 'Cash' ? cashFileNo : undefined,
      matchedFileId,
      sellerName: sellerName.trim(),
      sellerFatherOrHusband: sellerFatherOrHusband.trim(),
      sellerCnic: sellerCnic.trim(),
      sellerAddress: sellerAddress.trim(),
      sellerPhone: sellerPhone.trim(),
      sellerPhotoUrl,
      transferFeeAmount: Number(transferFeeAmount),
      transferFeeVoucherNo: transferFeeVoucherNo.trim(),
      transferFeeChallanUrl: transferFeeChallanUrl || undefined,
      transferFeeChallanName: transferFeeChallanName || undefined,
      buyerName: buyerName.trim(),
      buyerFatherOrHusband: buyerFatherOrHusband.trim(),
      buyerCnic: buyerCnic.trim(),
      buyerAddress: buyerAddress.trim(),
      buyerPhone: buyerPhone.trim(),
      buyerPhotoUrl,
      buyerNomineeName: buyerNomineeName.trim(),
      buyerNomineeRelation,
      buyerNomineeCnic: buyerNomineeCnic.trim(),
      biometricThumbSellerCompleted,
      signatureSellerCompleted,
      biometricThumbBuyerCompleted,
      signatureBuyerCompleted,
      officerAttestationCompleted: true,
      lockedByOfficer: true,
      officerSavedAt: now,
      scannedDocuments: [],
      status: 'Pending Verification',
      remarks,
      createdAt: now,
      updatedAt: now,
    };

    setSavedApp(newApp);
    onApplicationSaved(newApp, false);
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
          <span className="font-bold text-[#3d5a80]">Transfer Deed Form</span>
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

      {/* Locked State Banner after Officer Save */}
      {isLocked && savedApp && (
        <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div className="text-xs">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-black text-emerald-950 text-sm">
                  Transfer Deed Saved &amp; Locked ({savedApp.applicationNo})
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200 text-emerald-900">
                  {savedApp.status === 'Completed' ? 'Completed by Transfer Manager' : 'Sent to Transfer Manager'}
                </span>
              </div>
              <p className="text-emerald-800 mt-1 leading-relaxed">
                This transfer deed has been saved and locked — Officers cannot edit the form after saving. The Transfer Manager will open this deed, take a printout for physical ink thumb impressions &amp; signatures, and upload the scanned documents to complete the transfer.
              </p>
            </div>
          </div>
          {onPrintApplication && savedApp.status !== 'Completed' && (
            <button
              type="button"
              onClick={() => onPrintApplication(savedApp)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#293241] hover:bg-[#3d5a80] text-white font-bold text-xs shrink-0 transition"
            >
              <Printer className="w-4 h-4" />
              <span>Print Preview</span>
            </button>
          )}
        </div>
      )}

      {/* Official Society Emblem Header & Buyer Document Verification Checklist Message */}
      <div className="bg-gradient-to-r from-[#293241] via-[#293241] to-[#3d5a80] text-white rounded-2xl p-6 sm:p-7 shadow-md relative overflow-hidden border border-[#3d5a80]">
        <div className="absolute right-0 top-0 w-96 h-full bg-radial from-white/5 to-transparent pointer-events-none" />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 relative z-10">
          <div className="flex items-center gap-5">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white p-2 shadow-xl shrink-0 border-2 border-[#98c1d9] flex items-center justify-center">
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
            </div>
          </div>

          <div className="sm:text-right shrink-0">
            <div className="text-[11px] font-semibold text-[#98c1d9]">Assigned Desk</div>
            <div className="text-sm font-bold text-white">
              {currentOfficerAccount?.counterName || 'Counter A - Desk 1'}
            </div>
            <div className="text-[10px] text-[#e0fbfc] font-mono">
              Officer: {currentOfficerAccount?.officerName || currentUser.name}
            </div>
          </div>
        </div>

        {/* Buyer Document Verification Checklist Message Only */}
        <div className="mt-5 pt-4 border-t border-white/15 relative z-10">
          <div className="p-4 rounded-xl bg-white text-slate-900 border border-[#98c1d9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="font-bold text-slate-800 block text-xs">
                Buyer Document Verification Checklist
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                Verify original CNIC copy, signature specimen, and thumb biometric declaration for society deed records.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 shrink-0 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Original Buyer Documents Inspected by Transfer Officer</span>
            </div>
          </div>
        </div>
      </div>

      {/* Appointment Context Notice (Hidden for Officer account) */}
      {!isOfficer && appointment && (
        <div className="p-4 rounded-xl bg-[#e0fbfc] border border-[#98c1d9] flex items-center gap-3 shadow-xs">
          <span className="w-9 h-9 rounded-lg bg-[#293241] text-[#e0fbfc] flex items-center justify-center font-bold text-xs shrink-0">
            {appointment.tokenNumber}
          </span>
          <div className="text-xs">
            <span className="text-[#3d5a80] font-medium">Scheduled Slot Appointment: </span>
            <strong className="text-[#293241]">
              {appointment.slotDate} at {appointment.slotTime}
            </strong>
            <div className="text-[#293241] mt-0.5">
              Seller: <strong>{appointment.sellerName}</strong> ({appointment.sellerPhone}) &bull; Buyer:{' '}
              <strong>{appointment.buyerName}</strong> ({appointment.buyerPhone})
            </div>
          </div>
        </div>
      )}

      {/* Step 0: Officer Account Selector (Hidden for Officer account) */}
      {!isOfficer && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#0B256B] text-white flex items-center justify-center text-xs font-bold">
                0
              </span>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Transfer Officer Counter Allocation (2 Accounts)
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-500 font-semibold">
              Logged In: {currentUser.name}
            </span>
          </div>

          <div className="grid gap-2.5 grid-cols-1 sm:grid-cols-2">
            {visibleOfficerAccounts.map((acc) => {
              const isSelected = selectedAccountId === acc.id;
              const canSelect = !isLocked;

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
                  } ${!canSelect ? 'opacity-80 cursor-not-allowed' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">
                      {acc.accountNumber}
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#0B256B]" />}
                  </div>
                  <div className="text-xs font-bold text-slate-900 truncate">{acc.counterName}</div>
                  <div className="text-[10px] text-slate-500 truncate">{acc.officerName}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 1: File Category, Sub-Category, Plot Size & Auto-Fill */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#0B256B] text-white flex items-center justify-center text-xs font-bold">
              1
            </span>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              File Category, Sub-Category, Size &amp; File No.
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            {isFileParticularsLocked && <Lock className="w-3.5 h-3.5 text-amber-600" />}
            <span>{isOfficer ? 'Step 1 of 4 (Locked from Schedule)' : 'Step 1 of 4'}</span>
          </span>
        </div>

        {/* Category Toggle */}
        <div className="grid grid-cols-2 gap-3 max-w-md">
          <button
            type="button"
            disabled={isFileParticularsLocked}
            onClick={() => {
              if (isFileParticularsLocked) return;
              setFileCategoryType('Installment');
              setAutoFillNotification(null);
            }}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-2 ${
              fileCategoryType === 'Installment'
                ? 'bg-[#0B256B] text-white border-[#0B256B] shadow-xs'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            } ${isFileParticularsLocked ? 'opacity-80 cursor-not-allowed' : ''}`}
          >
            <Layers className="w-4 h-4" />
            Installment File
          </button>

          <button
            type="button"
            disabled={isFileParticularsLocked}
            onClick={() => {
              if (isFileParticularsLocked) return;
              setFileCategoryType('Cash');
              setAutoFillNotification(null);
            }}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-2 ${
              fileCategoryType === 'Cash'
                ? 'bg-[#0B256B] text-white border-[#0B256B] shadow-xs'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            } ${isFileParticularsLocked ? 'opacity-80 cursor-not-allowed' : ''}`}
          >
            <Banknote className="w-4 h-4" />
            Cash File
          </button>
        </div>

        {/* Dynamic Fields (Locked for Officers) */}
        {fileCategoryType === 'Installment' ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Sub-Category Quota <span className="text-red-500">*</span>
              </label>
              <select
                disabled={isFileParticularsLocked}
                value={installmentCategory}
                onChange={(e) => setInstallmentCategory(e.target.value as InstallmentCategory)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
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
                disabled={isFileParticularsLocked}
                value={installmentPlotSize}
                onChange={(e) => setInstallmentPlotSize(e.target.value as PlotSize)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
              >
                <option value="A20">A20 — 1 Kanal (20 Marla)</option>
                <option value="B10">B10 — 10 Marla</option>
                <option value="C7">C7 — 7 Marla</option>
                <option value="D5">D5 — 5 Marla</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                File Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  disabled={isFileParticularsLocked}
                  value={installmentFileNo}
                  onChange={(e) => setInstallmentFileNo(e.target.value)}
                  onBlur={handleFileNoBlur}
                  placeholder="e.g. No.WECHSM/Application/Reg.NO:1961-WAPDA-A"
                  className="w-full pl-3 pr-20 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
                />
                {!isFileParticularsLocked && (
                  <button
                    type="button"
                    onClick={() => triggerAutoFill(installmentFileNo, 'Installment')}
                    className="absolute right-1 top-1/2 -translate-y-1/2 px-2 py-1 text-[10px] font-bold rounded bg-blue-100 hover:bg-blue-200 text-[#0B256B]"
                  >
                    Auto-Fill
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Road Site (Sub-Category) <span className="text-red-500">*</span>
              </label>
              <select
                disabled={isFileParticularsLocked}
                value={cashSite}
                onChange={(e) => setCashSite(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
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
                disabled={isFileParticularsLocked}
                value={cashMozajat}
                onChange={(e) => setCashMozajat(e.target.value)}
                placeholder="e.g. Mauza Bosan"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                File Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  disabled={isFileParticularsLocked}
                  value={cashFileNo}
                  onChange={(e) => setCashFileNo(e.target.value)}
                  onBlur={handleFileNoBlur}
                  placeholder="e.g. No.WECHSM/Phase-III/123"
                  className="w-full pl-3 pr-20 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
                />
                {!isFileParticularsLocked && (
                  <button
                    type="button"
                    onClick={() => triggerAutoFill(cashFileNo, 'Cash')}
                    className="absolute right-1 top-1/2 -translate-y-1/2 px-2 py-1 text-[10px] font-bold rounded bg-blue-100 hover:bg-blue-200 text-[#0B256B]"
                  >
                    Auto-Fill
                  </button>
                )}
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

      {/* Step 2: Seller Details (Transferor) + Webcam Photo + Fee & Challan Upload */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#0B256B] text-white flex items-center justify-center text-xs font-bold">
              2
            </span>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Seller Particulars &amp; Fee Challan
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
              disabled={isFileParticularsLocked}
              value={sellerName}
              onChange={(e) => setSellerName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-bold text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Father or Husband Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              disabled={isFileParticularsLocked}
              value={sellerFatherOrHusband}
              onChange={(e) => setSellerFatherOrHusband(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              ID Card No (CNIC) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              disabled={isFileParticularsLocked}
              value={sellerCnic}
              onChange={(e) => setSellerCnic(e.target.value)}
              placeholder="36302-XXXXXXX-X"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Seller Phone <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              disabled={isFileParticularsLocked}
              value={sellerPhone}
              onChange={(e) => setSellerPhone(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Permanent Residential Address <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              disabled={isFileParticularsLocked}
              value={sellerAddress}
              onChange={(e) => setSellerAddress(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
              required
            />
          </div>
        </div>

        {/* Seller Webcam Photograph + Fee Amount, Challan No & Upload Challan */}
        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-5">
          <WebcamPhotoCapture
            label="Seller Photograph (Webcam)"
            photoUrl={sellerPhotoUrl}
            onPhotoCaptured={(url) => setSellerPhotoUrl(url)}
            onPhotoRemoved={() => setSellerPhotoUrl('')}
            disabled={isLocked}
            required
            roleHint="Transferor / Seller"
          />

          {/* Fee Amount, Challan Number & Upload Challan */}
          <div className="p-4 rounded-xl bg-[#e0fbfc]/40 border border-[#98c1d9] space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-black text-[#293241] text-xs uppercase tracking-wider">
                Transfer Fee &amp; Bank Challan
              </span>
              <span className="text-[11px] font-bold text-[#3d5a80]">
                {formatPKR(transferFeeAmount || 0)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#293241] mb-1">
                  Fee Amount (PKR) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={0}
                  disabled={isLocked}
                  value={transferFeeAmount}
                  onChange={(e) => setTransferFeeAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono font-bold text-[#293241] disabled:bg-slate-100"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#293241] mb-1">
                  Challan Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  disabled={isLocked}
                  value={transferFeeVoucherNo}
                  onChange={(e) => setTransferFeeVoucherNo(e.target.value)}
                  placeholder="e.g. CH-HBL-2026-0041"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono font-bold text-[#293241] disabled:bg-slate-100"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#293241] mb-1">
                Upload Paid Challan Copy (Image / PDF)
              </label>

              {transferFeeChallanUrl ? (
                <div className="p-2.5 rounded-lg bg-white border border-emerald-300 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-semibold text-[#293241] truncate">
                      {transferFeeChallanName || 'Paid_Challan_Copy'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={transferFeeChallanUrl}
                      download={transferFeeChallanName || 'challan'}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#e0fbfc] text-[#3d5a80] text-[10px] font-bold hover:bg-[#98c1d9]/40"
                    >
                      <Eye className="w-3 h-3" />
                      View
                    </a>
                    {!isLocked && (
                      <button
                        type="button"
                        onClick={() => {
                          setTransferFeeChallanUrl('');
                          setTransferFeeChallanName('');
                        }}
                        className="p-1 rounded text-red-500 hover:bg-red-50"
                        title="Remove Challan"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => challanInputRef.current?.click()}
                  className="w-full py-2.5 px-3 rounded-lg border-2 border-dashed border-[#3d5a80]/50 bg-white hover:bg-slate-50 text-[#3d5a80] text-xs font-bold flex items-center justify-center gap-2 transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload Challan (JPG, PNG, WEBP, PDF)</span>
                </button>
              )}

              <input
                ref={challanInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp,application/pdf"
                onChange={handleChallanUpload}
                className="hidden"
                disabled={isLocked}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Step 3: Buyer Details (Transferee) + Webcam Photo */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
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
              disabled={isFileParticularsLocked}
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-bold text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Father or Husband Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              disabled={isFileParticularsLocked}
              value={buyerFatherOrHusband}
              onChange={(e) => setBuyerFatherOrHusband(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              ID Card No (CNIC) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              disabled={isFileParticularsLocked}
              value={buyerCnic}
              onChange={(e) => setBuyerCnic(e.target.value)}
              placeholder="36302-XXXXXXX-X"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Buyer Phone (For Allotment SMS) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              disabled={isFileParticularsLocked}
              value={buyerPhone}
              onChange={(e) => setBuyerPhone(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Permanent Residential Address <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              disabled={isFileParticularsLocked}
              value={buyerAddress}
              onChange={(e) => setBuyerAddress(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
              required
            />
          </div>
        </div>

        {/* Buyer Webcam Photograph + Nominee */}
        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-5">
          <WebcamPhotoCapture
            label="Buyer Photograph (Webcam)"
            photoUrl={buyerPhotoUrl}
            onPhotoCaptured={(url) => setBuyerPhotoUrl(url)}
            onPhotoRemoved={() => setBuyerPhotoUrl('')}
            disabled={isLocked}
            required
            roleHint="Transferee / Buyer"
          />

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Buyer Nominee / Next of Kin
            </div>
            <div className="space-y-2.5">
              <div>
                <label className="block text-xs text-slate-600 mb-1">Nominee Name</label>
                <input
                  type="text"
                  disabled={isLocked}
                  value={buyerNomineeName}
                  onChange={(e) => setBuyerNomineeName(e.target.value)}
                  placeholder="e.g. Saima Aslam"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 disabled:bg-slate-100"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Relationship</label>
                  <select
                    disabled={isLocked}
                    value={buyerNomineeRelation}
                    onChange={(e) => setBuyerNomineeRelation(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 font-medium disabled:bg-slate-100"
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
                    disabled={isLocked}
                    value={buyerNomineeCnic}
                    onChange={(e) => setBuyerNomineeCnic(e.target.value)}
                    placeholder="36302-XXXXXXX-X"
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white font-mono text-slate-900 disabled:bg-slate-100"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Step 4: Physical Biometrics & Signature Attestation (4 Sections: 2 Seller + 2 Buyer) */}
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
          <strong className="font-bold text-[#0B256B]">Physical Ink Thumb &amp; Signature Attestation: </strong>
          All four physical attestations below are mandatory on the printed deed. After saving, the Transfer Manager will print the deed to obtain ink thumb impressions and signatures from both Seller and Buyer, then upload the scanned documents to complete the transfer.
        </div>

        {/* 4 Mandatory Non-Editable Sections: 2 for Seller, 2 for Buyer (No uncheckable checkboxes) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* 1. Seller Ink Thumb Impression */}
          <div className="flex flex-col justify-between gap-2 p-4 rounded-xl border-2 border-amber-300 bg-amber-50/50">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-black uppercase">
                Seller 1/2
              </span>
              <span className="text-[10px] font-bold text-amber-800 bg-white px-2 py-0.5 rounded border border-amber-200">
                Mandatory
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Fingerprint className="w-5 h-5 text-amber-700 shrink-0" />
              <span className="font-bold text-xs text-slate-900">Seller Ink Thumb Impression</span>
            </div>
            <span className="text-[11px] text-slate-600">
              Left ink thumb impression box on printed deed
            </span>
          </div>

          {/* 2. Seller Signature */}
          <div className="flex flex-col justify-between gap-2 p-4 rounded-xl border-2 border-amber-300 bg-amber-50/50">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-black uppercase">
                Seller 2/2
              </span>
              <span className="text-[10px] font-bold text-amber-800 bg-white px-2 py-0.5 rounded border border-amber-200">
                Mandatory
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <PenTool className="w-5 h-5 text-amber-700 shrink-0" />
              <span className="font-bold text-xs text-slate-900">Seller Signature</span>
            </div>
            <span className="text-[11px] text-slate-600">
              Physical signature attestation of Seller on deed
            </span>
          </div>

          {/* 3. Buyer Ink Thumb Impression */}
          <div className="flex flex-col justify-between gap-2 p-4 rounded-xl border-2 border-emerald-300 bg-emerald-50/50">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[10px] font-black uppercase">
                Buyer 1/2
              </span>
              <span className="text-[10px] font-bold text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-200">
                Mandatory
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Fingerprint className="w-5 h-5 text-emerald-700 shrink-0" />
              <span className="font-bold text-xs text-slate-900">Buyer Ink Thumb Impression</span>
            </div>
            <span className="text-[11px] text-slate-600">
              Left ink thumb impression box on printed deed
            </span>
          </div>

          {/* 4. Buyer Signature */}
          <div className="flex flex-col justify-between gap-2 p-4 rounded-xl border-2 border-emerald-300 bg-emerald-50/50">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[10px] font-black uppercase">
                Buyer 2/2
              </span>
              <span className="text-[10px] font-bold text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-200">
                Mandatory
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <PenTool className="w-5 h-5 text-emerald-700 shrink-0" />
              <span className="font-bold text-xs text-slate-900">Buyer Signature</span>
            </div>
            <span className="text-[11px] text-slate-600">
              Physical signature attestation of Buyer on deed
            </span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Transfer Officer Counter Notes / Remarks
          </label>
          <input
            type="text"
            disabled={isLocked}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 disabled:bg-slate-100"
          />
        </div>
      </div>

      {/* Execution Actions Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          {isLocked ? (
            <>
              <Lock className="w-5 h-5 text-emerald-600 shrink-0" />
              <span className="font-bold text-emerald-800">
                Form saved and locked. Officers cannot edit a saved transfer deed.
              </span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>
                Saving locks this form for the officer and forwards the deed to the Transfer Manager.
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
          >
            {isLocked ? 'Back to Schedule' : 'Cancel'}
          </button>

          {!isLocked && (
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#ee6c4d] hover:bg-[#e05837] text-white text-xs font-black shadow-md shadow-[#ee6c4d]/30 transition"
            >
              <Save className="w-4 h-4" />
              Save Transfer Deed
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
