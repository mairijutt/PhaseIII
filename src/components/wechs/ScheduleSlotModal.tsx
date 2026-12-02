import React, { useState, useEffect, useMemo } from 'react';
import { X, MessageSquare, UserCheck, Check, ShieldCheck, CheckCircle2, FileSearch } from 'lucide-react';
import {
  TransferSlotAppointment,
  UserSession,
  InstallmentCategory,
  PlotSize,
  InstallmentFile,
  CashFile
} from '../../types';
import { OFFICER_ACCOUNTS } from '../../data/initialData';
import { sendTransferSlotSMS } from '../../services/smsService';
import { getInstallmentFiles, getCashFiles } from '../../services/storageService';

interface ScheduleSlotModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserSession;
  onAppointmentBooked: (appointment: TransferSlotAppointment) => void;
  editingAppointment?: TransferSlotAppointment | null;
  onAppointmentUpdated?: (appointment: TransferSlotAppointment) => void;
}

const DEFAULT_TIME_SLOTS = [
  '09:30 AM',
  '10:15 AM',
  '11:00 AM',
  '11:45 AM',
  '12:30 PM',
  '02:15 PM',
  '03:00 PM',
  '03:45 PM',
];

export const ScheduleSlotModal: React.FC<ScheduleSlotModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onAppointmentBooked,
  editingAppointment = null,
  onAppointmentUpdated,
}) => {
  // Account allocation:
  // If transfer_officer: default to his own account
  // If super_admin or admin: can choose between account1 .. account6
  const defaultAccount =
    currentUser.role === 'transfer_officer' && currentUser.accountId
      ? currentUser.accountId
      : 'account1';

  const isEditMode = Boolean(editingAppointment);
  const canEditSchedule = Boolean(
    editingAppointment &&
      (currentUser.role === 'admin' || currentUser.role === 'super_admin') &&
      editingAppointment.status === 'Scheduled' &&
      !editingAppointment.transferApplicationId
  );

  const [selectedAccountId, setSelectedAccountId] = useState<string>(defaultAccount);
  const [slotDate, setSlotDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [slotTime, setSlotTime] = useState<string>('10:15 AM');

  // File particulars selected at scheduling (officer can change while starting transfer)
  const [fileCategoryHint, setFileCategoryHint] = useState<'Installment' | 'Cash'>('Installment');
  const [installmentCategoryHint, setInstallmentCategoryHint] = useState<InstallmentCategory>('Wapda');
  const [installmentPlotSizeHint, setInstallmentPlotSizeHint] = useState<PlotSize>('A20');
  const [cashSiteHint, setCashSiteHint] = useState<string>('Bosan Road');
  const [cashMozajatHint, setCashMozajatHint] = useState<string>('Mauza Bosan');
  const [fileNoHint, setFileNoHint] = useState<string>('');

  // Seller and Buyer particulars (Name, Father/Husband Name, Phone, ID Card No., Address)
  const [sellerName, setSellerName] = useState<string>('');
  const [sellerFatherOrHusband, setSellerFatherOrHusband] = useState<string>('');
  const [sellerPhone, setSellerPhone] = useState<string>('');
  const [sellerCnic, setSellerCnic] = useState<string>('');
  const [sellerAddress, setSellerAddress] = useState<string>('');
  const [buyerName, setBuyerName] = useState<string>('');
  const [buyerFatherOrHusband, setBuyerFatherOrHusband] = useState<string>('');
  const [buyerPhone, setBuyerPhone] = useState<string>('');
  const [buyerCnic, setBuyerCnic] = useState<string>('');
  const [buyerAddress, setBuyerAddress] = useState<string>('');

  const [resendSmsOnUpdate, setResendSmsOnUpdate] = useState<boolean>(false);
  const [installmentFiles, setInstallmentFiles] = useState<InstallmentFile[]>([]);
  const [cashFiles, setCashFiles] = useState<CashFile[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const [isSendingSMS, setIsSendingSMS] = useState<boolean>(false);

  const formatOwnerAddress = (address?: string, city?: string) => {
    const cleanAddr = (address || '').trim();
    const cleanCity = (city || '').trim();
    if (!cleanAddr) return cleanCity;
    if (!cleanCity || cleanAddr.toLowerCase().includes(cleanCity.toLowerCase())) return cleanAddr;
    return `${cleanAddr}, ${cleanCity}`;
  };

  useEffect(() => {
    if (!isOpen) return;
    setInstallmentFiles(getInstallmentFiles());
    setCashFiles(getCashFiles());
    setFormError(null);

    if (editingAppointment) {
      setSelectedAccountId(editingAppointment.accountId || 'account1');
      setSlotDate(editingAppointment.slotDate || new Date().toISOString().split('T')[0]);
      setSlotTime(editingAppointment.slotTime || '10:15 AM');
      setBuyerName(editingAppointment.buyerName || '');
      setBuyerFatherOrHusband(editingAppointment.buyerFatherOrHusband || '');
      setBuyerPhone(editingAppointment.buyerPhone || '');
      setBuyerCnic(editingAppointment.buyerCnic || '');
      setBuyerAddress(editingAppointment.buyerAddress || '');
      setSellerName(editingAppointment.sellerName || '');
      setSellerFatherOrHusband(editingAppointment.sellerFatherOrHusband || '');
      setSellerPhone(editingAppointment.sellerPhone || '');
      setSellerCnic(editingAppointment.sellerCnic || '');
      setSellerAddress(editingAppointment.sellerAddress || '');
      setFileCategoryHint(editingAppointment.fileCategoryHint || 'Installment');
      setInstallmentCategoryHint(editingAppointment.installmentCategoryHint || 'Wapda');
      setInstallmentPlotSizeHint(editingAppointment.installmentPlotSizeHint || 'A20');
      setCashSiteHint(editingAppointment.cashSiteHint || 'Bosan Road');
      setCashMozajatHint(editingAppointment.cashMozajatHint || 'Mauza Bosan');
      setFileNoHint(editingAppointment.fileNoHint || '');
      setResendSmsOnUpdate(false);
    } else {
      setSelectedAccountId(
        currentUser.role === 'transfer_officer' && currentUser.accountId
          ? currentUser.accountId
          : 'account1'
      );
      setSlotDate(new Date().toISOString().split('T')[0]);
      setSlotTime('10:15 AM');
      setBuyerName('');
      setBuyerFatherOrHusband('');
      setBuyerPhone('');
      setBuyerCnic('');
      setBuyerAddress('');
      setSellerName('');
      setSellerFatherOrHusband('');
      setSellerPhone('');
      setSellerCnic('');
      setSellerAddress('');
      setFileCategoryHint('Installment');
      setInstallmentCategoryHint('Wapda');
      setInstallmentPlotSizeHint('A20');
      setCashSiteHint('Bosan Road');
      setCashMozajatHint('Mauza Bosan');
      setFileNoHint('');
      setResendSmsOnUpdate(false);
    }
  }, [isOpen, editingAppointment, currentUser]);

  // Match file across BOTH Installment and Cash files in system
  const matchedSystemFile = useMemo(() => {
    const clean = fileNoHint.trim().toLowerCase();
    if (!clean) return null;

    const instMatch = installmentFiles.find((f) => f.fileNo.trim().toLowerCase() === clean);
    if (instMatch) {
      return { type: 'Installment' as const, file: instMatch };
    }

    const cashMatch = cashFiles.find((f) => f.fileNo.trim().toLowerCase() === clean);
    if (cashMatch) {
      return { type: 'Cash' as const, file: cashMatch };
    }

    return null;
  }, [fileNoHint, installmentFiles, cashFiles]);

  const handleFileNoChange = (rawVal: string) => {
    setFileNoHint(rawVal);
    setFormError(null);
    const clean = rawVal.trim().toLowerCase();
    if (!clean) return;

    const instMatch = installmentFiles.find((f) => f.fileNo.trim().toLowerCase() === clean);
    if (instMatch) {
      setFileCategoryHint('Installment');
      setInstallmentCategoryHint(instMatch.category);
      setInstallmentPlotSizeHint(instMatch.size);
      setSellerName(instMatch.currentOwner.fullName || '');
      setSellerFatherOrHusband(instMatch.currentOwner.fatherOrHusbandName || '');
      setSellerPhone(instMatch.currentOwner.phone || '');
      setSellerCnic(instMatch.currentOwner.cnic || '');
      setSellerAddress(formatOwnerAddress(instMatch.currentOwner.address, instMatch.currentOwner.city));
      return;
    }

    const cashMatch = cashFiles.find((f) => f.fileNo.trim().toLowerCase() === clean);
    if (cashMatch) {
      setFileCategoryHint('Cash');
      setCashSiteHint(cashMatch.site);
      setCashMozajatHint(cashMatch.mozajat || 'Mauza Bosan');
      setSellerName(cashMatch.currentOwner.fullName || '');
      setSellerFatherOrHusband(cashMatch.currentOwner.fatherOrHusbandName || '');
      setSellerPhone(cashMatch.currentOwner.phone || '');
      setSellerCnic(cashMatch.currentOwner.cnic || '');
      setSellerAddress(formatOwnerAddress(cashMatch.currentOwner.address, cashMatch.currentOwner.city));
    }
  };

  if (!isOpen) return null;

  const selectedOfficer = OFFICER_ACCOUNTS.find((a) => a.id === selectedAccountId) || OFFICER_ACCOUNTS[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!fileNoHint.trim()) {
      setFormError('Please enter the File No. so it is locked for the Transfer Officer.');
      return;
    }

    if (
      !sellerName.trim() ||
      !sellerFatherOrHusband.trim() ||
      !sellerPhone.trim() ||
      !sellerCnic.trim() ||
      !sellerAddress.trim() ||
      !buyerName.trim() ||
      !buyerFatherOrHusband.trim() ||
      !buyerPhone.trim() ||
      !buyerCnic.trim() ||
      !buyerAddress.trim()
    ) {
      setFormError(
        'Please fill in Name, Father / Husband Name, Phone, ID Card No. (CNIC), and Address for both Seller and Buyer.'
      );
      return;
    }

    if (isEditMode && editingAppointment) {
      if (!canEditSchedule) {
        setFormError('Only Admin can edit a schedule before the transfer has started.');
        return;
      }

      const updatedAppointment: TransferSlotAppointment = {
        ...editingAppointment,
        slotDate,
        slotTime,
        accountId: selectedOfficer.id,
        accountName: `${selectedOfficer.accountNumber} (${selectedOfficer.counterName})`,
        officerName: selectedOfficer.officerName,
        buyerName: buyerName.trim(),
        buyerFatherOrHusband: buyerFatherOrHusband.trim(),
        buyerPhone: buyerPhone.trim(),
        buyerCnic: buyerCnic.trim(),
        buyerAddress: buyerAddress.trim(),
        sellerName: sellerName.trim(),
        sellerFatherOrHusband: sellerFatherOrHusband.trim(),
        sellerPhone: sellerPhone.trim(),
        sellerCnic: sellerCnic.trim(),
        sellerAddress: sellerAddress.trim(),
        fileCategoryHint,
        installmentCategoryHint: fileCategoryHint === 'Installment' ? installmentCategoryHint : undefined,
        installmentPlotSizeHint: fileCategoryHint === 'Installment' ? installmentPlotSizeHint : undefined,
        cashSiteHint: fileCategoryHint === 'Cash' ? cashSiteHint : undefined,
        cashMozajatHint: fileCategoryHint === 'Cash' ? cashMozajatHint : undefined,
        fileNoHint: fileNoHint.trim() || undefined,
        smsNotificationSent: resendSmsOnUpdate ? true : editingAppointment.smsNotificationSent,
        smsSentAt: resendSmsOnUpdate ? new Date().toISOString() : editingAppointment.smsSentAt,
        updatedAt: new Date().toISOString(),
      };

      if (resendSmsOnUpdate) {
        setIsSendingSMS(true);
        try {
          await sendTransferSlotSMS(updatedAppointment);
        } catch (err) {
          console.error('SMS send simulated log:', err);
        }
        setIsSendingSMS(false);
      }

      onAppointmentUpdated?.(updatedAppointment);
      onClose();
      return;
    }

    setIsSendingSMS(true);

    const tokenNumber = `WECHS-TKN-${Math.floor(1000 + Math.random() * 9000)}`;

    const newAppointment: TransferSlotAppointment = {
      id: `apt-${Date.now()}`,
      tokenNumber,
      slotDate,
      slotTime,
      accountId: selectedOfficer.id,
      accountName: `${selectedOfficer.accountNumber} (${selectedOfficer.counterName})`,
      officerName: selectedOfficer.officerName,
      buyerName: buyerName.trim(),
      buyerFatherOrHusband: buyerFatherOrHusband.trim(),
      buyerPhone: buyerPhone.trim(),
      buyerCnic: buyerCnic.trim(),
      buyerAddress: buyerAddress.trim(),
      sellerName: sellerName.trim(),
      sellerFatherOrHusband: sellerFatherOrHusband.trim(),
      sellerPhone: sellerPhone.trim(),
      sellerCnic: sellerCnic.trim(),
      sellerAddress: sellerAddress.trim(),
      fileCategoryHint,
      installmentCategoryHint: fileCategoryHint === 'Installment' ? installmentCategoryHint : undefined,
      installmentPlotSizeHint: fileCategoryHint === 'Installment' ? installmentPlotSizeHint : undefined,
      cashSiteHint: fileCategoryHint === 'Cash' ? cashSiteHint : undefined,
      cashMozajatHint: fileCategoryHint === 'Cash' ? cashMozajatHint : undefined,
      fileNoHint: fileNoHint.trim() || undefined,
      status: 'Scheduled',
      smsNotificationSent: true,
      smsSentAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      // Trigger Auto SMS to both Buyer and Seller
      await sendTransferSlotSMS(newAppointment);
    } catch (err) {
      console.error('SMS send simulated log:', err);
    }

    setIsSendingSMS(false);
    onAppointmentBooked(newAppointment);
    onClose();
  };

  const isOfficerLocked = currentUser.role === 'transfer_officer';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#293241] text-white flex items-center justify-between border-b border-[#3d5a80] shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-xl bg-white p-1 border-2 border-[#98c1d9] flex items-center justify-center shadow-md shrink-0">
              <img
                src="/assets/aistudio/PHASE-III_logo_f401bc18.png"
                alt="W.E.C.H.S."
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-black text-white">
                  {isEditMode ? 'Edit Transfer Schedule' : 'Schedule Transfer Slot'}
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-[#ee6c4d] text-white shadow-2xs">
                  {isEditMode && editingAppointment ? editingAppointment.tokenNumber : 'WECHS Phase III'}
                </span>
              </div>
              <p className="text-xs text-[#98c1d9]">
                {isEditMode
                  ? 'Admin edit allowed before transfer starts at the counter'
                  : 'Book appointment & auto-dispatch confirmation SMS to Buyer and Seller'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-[#98c1d9] hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto text-xs">
          {formError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 font-semibold text-xs">
              {formError}
            </div>
          )}

          {/* Counter / Account Allocation */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                Transfer Officer Counter (Account Allocation)
              </label>
              {isOfficerLocked ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                  Officer Default Account
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800">
                  Admin Selector: 6 Accounts
                </span>
              )}
            </div>

            {isOfficerLocked ? (
              <div className="p-3 rounded-lg bg-white border border-slate-300 text-xs flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900">{selectedOfficer.accountNumber} ({selectedOfficer.counterName})</div>
                  <div className="text-slate-500 text-[11px]">Officer: {selectedOfficer.officerName} • {selectedOfficer.roomNo}</div>
                </div>
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
              </div>
            ) : (
              <select
                value={selectedAccountId}
                onChange={(e) => setSelectedAccountId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white font-bold text-slate-800 focus:outline-none focus:border-emerald-500 text-xs shadow-2xs"
              >
                {OFFICER_ACCOUNTS.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.accountNumber} - {acc.counterName} ({acc.officerName} - {acc.roomNo})
                  </option>
                ))}
              </select>
            )}

            {/* Appointment Date & Time Slot */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Appointment Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={slotDate}
                  onChange={(e) => setSlotDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 font-medium focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Transfer Time Slot <span className="text-red-500">*</span>
                </label>
                <select
                  value={slotTime}
                  onChange={(e) => setSlotTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                >
                  {DEFAULT_TIME_SLOTS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* 1. File Category (2nd section right after Counter selection; File No. comes first) */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <FileSearch className="w-4 h-4 text-indigo-600" />
                <span>1. File Category</span>
              </h4>
              <span className="text-[10px] text-amber-700 font-semibold">Locked for Officer on Transfer Form</span>
            </div>

            {/* File No. FIRST — auto-fills File Category, Sub-Category, Size/Mozajat & Seller Info */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="block font-semibold text-slate-700">
                  File No. <span className="text-red-500">*</span>
                </label>
                {matchedSystemFile ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                    <CheckCircle2 className="w-3 h-3" />
                    Found in System ({matchedSystemFile.type}) — Auto-filled
                  </span>
                ) : fileNoHint.trim() ? (
                  <span className="text-[10px] font-semibold text-slate-500">
                    Not in system yet — fill particulars below
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-500">
                    Type or pick File No. to auto-fill file &amp; seller details
                  </span>
                )}
              </div>
              <input
                type="text"
                list="schedule-file-suggestions"
                value={fileNoHint}
                required
                onChange={(e) => handleFileNoChange(e.target.value)}
                placeholder="e.g. WPD-A20-0104 or CF-BOS-0081"
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
              />
              <datalist id="schedule-file-suggestions">
                {installmentFiles.map((f) => (
                  <option key={f.id} value={f.fileNo}>
                    {f.fileNo} — Installment ({f.category} • {f.size}) • {f.currentOwner.fullName}
                  </option>
                ))}
                {cashFiles.map((f) => (
                  <option key={f.id} value={f.fileNo}>
                    {f.fileNo} — Cash ({f.site} • {f.mozajat}) • {f.currentOwner.fullName}
                  </option>
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  File Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={fileCategoryHint}
                  onChange={(e) => {
                    const val = e.target.value as 'Installment' | 'Cash';
                    setFileCategoryHint(val);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-800"
                >
                  <option value="Installment">Installment File</option>
                  <option value="Cash">Cash File</option>
                </select>
              </div>

              {fileCategoryHint === 'Installment' ? (
                <>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Sub-Category Quota <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={installmentCategoryHint}
                      onChange={(e) => setInstallmentCategoryHint(e.target.value as InstallmentCategory)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-800"
                    >
                      <option value="Wapda">Wapda</option>
                      <option value="Mapco">Mapco</option>
                      <option value="Govt">Govt</option>
                      <option value="General Public">General Public</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Plot Size <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={installmentPlotSizeHint}
                      onChange={(e) => setInstallmentPlotSizeHint(e.target.value as PlotSize)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-800"
                    >
                      <option value="A20">A20 — 1 Kanal (20 Marla)</option>
                      <option value="B10">B10 — 10 Marla</option>
                      <option value="C7">C7 — 7 Marla</option>
                      <option value="D5">D5 — 5 Marla</option>
                    </select>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Road Site (Sub-Category) <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={cashSiteHint}
                      onChange={(e) => {
                        const site = e.target.value;
                        setCashSiteHint(site);
                        if (site.includes('Khanewal')) setCashMozajatHint('Mauza Durana Langana');
                        else if (site.includes('Mattital')) setCashMozajatHint('Mauza Mattital');
                        else setCashMozajatHint('Mauza Bosan');
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-800"
                    >
                      <option value="Khanewal Road">Khanewal Road</option>
                      <option value="Mattital Road">Mattital Road</option>
                      <option value="Bosan Road">Bosan Road</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Mozajat (Revenue Mauza) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={cashMozajatHint}
                      onChange={(e) => setCashMozajatHint(e.target.value)}
                      placeholder="e.g. Mauza Bosan"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-800"
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* 2. Seller Information */}
          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-3">
            <h4 className="font-bold text-amber-950 uppercase tracking-wider text-[11px] flex items-center justify-between">
              <span>2. Seller Information</span>
              <span className="text-[10px] text-amber-700 font-normal">
                {matchedSystemFile ? 'Auto-filled from File Owner • SMS Recipient 1' : 'SMS Recipient 1'}
              </span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Seller Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  placeholder="e.g. Muhammad Tariq Mehmood"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 font-medium focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Father / Husband Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={sellerFatherOrHusband}
                  onChange={(e) => setSellerFatherOrHusband(e.target.value)}
                  placeholder="e.g. S/O Haji Mehmood Alam"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 font-medium focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={sellerPhone}
                  onChange={(e) => setSellerPhone(e.target.value)}
                  placeholder="0300-7654321"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  ID Card No. (CNIC) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={sellerCnic}
                  onChange={(e) => setSellerCnic(e.target.value)}
                  placeholder="36302-1234567-1"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={sellerAddress}
                  onChange={(e) => setSellerAddress(e.target.value)}
                  placeholder="e.g. House # 42, WAPDA Colony, Northern Bypass, Multan"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 font-medium focus:outline-none focus:border-amber-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* 3. Buyer Information */}
          <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200/80 space-y-3">
            <h4 className="font-bold text-emerald-950 uppercase tracking-wider text-[11px] flex items-center justify-between">
              <span>3. Buyer Information</span>
              <span className="text-[10px] text-emerald-700 font-normal">SMS Recipient 2</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Buyer Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="e.g. Muhammad Salman Asif"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 font-medium focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Father / Husband Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={buyerFatherOrHusband}
                  onChange={(e) => setBuyerFatherOrHusband(e.target.value)}
                  placeholder="e.g. S/O Asif Ali"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 font-medium focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  ID Card No. (CNIC) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={buyerCnic}
                  onChange={(e) => setBuyerCnic(e.target.value)}
                  placeholder="36302-9876543-1"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={buyerAddress}
                  onChange={(e) => setBuyerAddress(e.target.value)}
                  placeholder="e.g. Street # 5, Gulgasht Colony, Multan"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 font-medium focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Live SMS Preview / Optional Update SMS */}
          <div className="p-3.5 rounded-xl bg-slate-900 text-slate-200 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-[11px]">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Automated SMS Dispatch Preview (Both Numbers)</span>
              </div>
              {isEditMode && (
                <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-200 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={resendSmsOnUpdate}
                    onChange={(e) => setResendSmsOnUpdate(e.target.checked)}
                    className="rounded border-slate-600 text-[#ee6c4d] focus:ring-[#ee6c4d]"
                  />
                  <span>Re-send updated SMS</span>
                </label>
              )}
            </div>
            <p className="text-[11px] text-slate-300 font-mono leading-relaxed bg-slate-950 p-2.5 rounded-lg border border-slate-800">
              "WECHS Multan Phase III: Dear [Party], Your plot transfer appointment is CONFIRMED on {slotDate} at {slotTime} at {selectedOfficer.accountNumber} ({selectedOfficer.counterName}). Please bring original CNIC, Photos &amp; Documents. UAN: 061-6512345."
            </p>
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
              disabled={isSendingSMS}
              className="px-5 py-2.5 rounded-xl bg-[#ee6c4d] hover:bg-[#e05837] text-white font-black shadow-md shadow-[#ee6c4d]/30 transition flex items-center gap-2"
            >
              <Check className="w-4 h-4 text-white" />
              {isSendingSMS
                ? 'Dispatching SMS...'
                : isEditMode
                ? 'Save Schedule Changes'
                : 'Confirm Slot & Send SMS'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
