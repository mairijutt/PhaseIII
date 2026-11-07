import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, MessageSquare, UserCheck, Phone, Check, ShieldCheck, Building2 } from 'lucide-react';
import { TransferSlotAppointment, UserSession } from '../../types';
import { OFFICER_ACCOUNTS } from '../../data/initialData';
import { sendTransferSlotSMS } from '../../services/smsService';

interface ScheduleSlotModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserSession;
  onAppointmentBooked: (appointment: TransferSlotAppointment) => void;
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
}) => {
  // Account allocation:
  // If transfer_officer: default to his own account
  // If super_admin or admin: can choose between account1 .. account6
  const defaultAccount =
    currentUser.role === 'transfer_officer' && currentUser.accountId
      ? currentUser.accountId
      : 'account1';

  const [selectedAccountId, setSelectedAccountId] = useState<string>(defaultAccount);
  const [slotDate, setSlotDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [slotTime, setSlotTime] = useState<string>('10:15 AM');

  // ONLY need buyer and seller name and phone number
  const [buyerName, setBuyerName] = useState<string>('');
  const [buyerPhone, setBuyerPhone] = useState<string>('');
  const [sellerName, setSellerName] = useState<string>('');
  const [sellerPhone, setSellerPhone] = useState<string>('');

  // Optional hint
  const [fileCategoryHint, setFileCategoryHint] = useState<'Installment' | 'Cash'>('Installment');
  const [fileNoHint, setFileNoHint] = useState<string>('');

  const [isSendingSMS, setIsSendingSMS] = useState<boolean>(false);

  useEffect(() => {
    if (currentUser.role === 'transfer_officer' && currentUser.accountId) {
      setSelectedAccountId(currentUser.accountId);
    }
  }, [currentUser]);

  if (!isOpen) return null;

  const selectedOfficer = OFFICER_ACCOUNTS.find((a) => a.id === selectedAccountId) || OFFICER_ACCOUNTS[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!buyerName.trim() || !buyerPhone.trim() || !sellerName.trim() || !sellerPhone.trim()) {
      alert('Please fill in Buyer Name, Buyer Phone, Seller Name, and Seller Phone.');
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
      buyerPhone: buyerPhone.trim(),
      sellerName: sellerName.trim(),
      sellerPhone: sellerPhone.trim(),
      fileCategoryHint,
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
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-white">
                  Schedule Transfer Slot
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-[#ee6c4d] text-white shadow-2xs">
                  WECHS Phase III
                </span>
              </div>
              <p className="text-xs text-[#98c1d9]">
                Book appointment &amp; auto-dispatch confirmation SMS to Buyer and Seller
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
          {/* Section 1: Counter / Account Allocation */}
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
          </div>

          {/* Section 2: Date & Time Slot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Appointment Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={slotDate}
                onChange={(e) => setSlotDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 font-medium focus:outline-none focus:border-emerald-500"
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

          {/* Section 3: Buyer Details (Name & Phone) */}
          <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200/80 space-y-3">
            <h4 className="font-bold text-emerald-950 uppercase tracking-wider text-[11px] flex items-center justify-between">
              <span>1. Buyer Information</span>
              <span className="text-[10px] text-emerald-700 font-normal">SMS Recipient 1</span>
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
                  Buyer Mobile Number <span className="text-red-500">*</span>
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
            </div>
          </div>

          {/* Section 4: Seller Details (Name & Phone) */}
          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-3">
            <h4 className="font-bold text-amber-950 uppercase tracking-wider text-[11px] flex items-center justify-between">
              <span>2. Seller Information</span>
              <span className="text-[10px] text-amber-700 font-normal">SMS Recipient 2</span>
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
                  Seller Mobile Number <span className="text-red-500">*</span>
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
            </div>
          </div>

          {/* Optional File Details Hint */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">File Category</label>
              <select
                value={fileCategoryHint}
                onChange={(e) => setFileCategoryHint(e.target.value as any)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800"
              >
                <option value="Installment">Installment File (Wapda/Mapco/Govt/Public)</option>
                <option value="Cash">Cash File (Khanewal/Mattital/Bosan Mozajat)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">File No (Optional)</label>
              <input
                type="text"
                value={fileNoHint}
                onChange={(e) => setFileNoHint(e.target.value)}
                placeholder="e.g. WPD-A20-0104 or CF-BOS-0081"
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-slate-800"
              />
            </div>
          </div>

          {/* Live SMS Preview */}
          <div className="p-3.5 rounded-xl bg-slate-900 text-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-[11px]">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Automated SMS Dispatch Preview (Both Numbers)</span>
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
              {isSendingSMS ? 'Dispatching SMS...' : 'Confirm Slot & Send SMS'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
