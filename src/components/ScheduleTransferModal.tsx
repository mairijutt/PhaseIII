import React, { useState, useEffect } from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  Check, 
  Building2, 
  User, 
  AlertCircle, 
  CheckCircle2, 
  Layers, 
  Banknote,
  ShieldCheck,
  FileText
} from 'lucide-react';
import { 
  InstallmentFile, 
  CashFile, 
  TransferAppointment, 
  AppointmentPriority, 
  OwnerDetails,
  PLOT_SIZE_CONFIG 
} from '../types';
import { formatPKR } from '../services/storageService';

interface ScheduleTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  installmentFiles: InstallmentFile[];
  cashFiles: CashFile[];
  preSelectedFileId?: string;
  onSchedule: (appointment: Omit<TransferAppointment, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

const TIME_SLOTS = [
  '09:30 AM - 10:15 AM',
  '10:15 AM - 11:00 AM',
  '11:00 AM - 11:45 AM',
  '11:45 AM - 12:30 PM',
  '02:00 PM - 02:45 PM',
  '02:45 PM - 03:30 PM',
  '03:30 PM - 04:15 PM',
];

const COUNTERS = [
  'Counter 1 - Cash & Mozajat Branch (Khanewal/Mattital/Bosan)',
  'Counter 2 - Wapda & Mepco Quota Directorate',
  'Counter 3 - Executive & Urgent Fast-Track Hall',
  'Counter 4 - Govt & General Public Counter',
];

const HEARING_OFFICERS = [
  'Rana Muhammad Tariq (Director Allotment & Transfer)',
  'Chaudhary Abdul Wahab (Deputy Director Revenue & Registry)',
  'Malik Jahangir Aslam (Senior Transfer Officer)',
  'Syed Nadeem Shah (Assistant Director Land Records)',
];

export const ScheduleTransferModal: React.FC<ScheduleTransferModalProps> = ({
  isOpen,
  onClose,
  installmentFiles,
  cashFiles,
  preSelectedFileId,
  onSchedule,
}) => {
  // Combine all files for selection
  const allAvailableFiles = [
    ...installmentFiles.map((f) => ({
      id: f.id,
      fileNo: f.fileNo,
      type: 'Installment' as const,
      categoryOrSite: `${f.category} (${f.size} - ${PLOT_SIZE_CONFIG[f.size]?.title})`,
      owner: f.currentOwner,
      hasPendingDues: f.installments.some((i) => i.status !== 'Paid'),
      totalPrice: f.totalPrice,
      totalPaid: f.installments.reduce((sum, i) => sum + (i.amountPaid || 0), 0),
    })),
    ...cashFiles.map((f) => ({
      id: f.id,
      fileNo: f.fileNo,
      type: 'Cash' as const,
      categoryOrSite: `${f.site} (${f.mozajat})`,
      owner: f.currentOwner,
      hasPendingDues: f.remainingCashPayable > 0,
      totalPrice: f.totalCashPrice,
      totalPaid: f.tokenOrBayanaPaid,
    })),
  ];

  const [selectedFileId, setSelectedFileId] = useState<string>(
    preSelectedFileId || allAvailableFiles[0]?.id || ''
  );

  const selectedFileObj = allAvailableFiles.find((f) => f.id === selectedFileId);

  // Appointment schedule details
  const [scheduledDate, setScheduledDate] = useState<string>(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 2);
    return tomorrow.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState<string>(TIME_SLOTS[1]);
  const [counterOrBranch, setCounterOrBranch] = useState<string>(COUNTERS[0]);
  const [hearingOfficer, setHearingOfficer] = useState<string>(HEARING_OFFICERS[0]);
  const [priority, setPriority] = useState<AppointmentPriority>('Standard');

  // Purchaser / Buyer details
  const [buyerFullName, setBuyerFullName] = useState('');
  const [buyerFatherName, setBuyerFatherName] = useState('');
  const [buyerCnic, setBuyerCnic] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerAddress, setBuyerAddress] = useState('');
  const [buyerCity, setBuyerCity] = useState('Multan');
  const [buyerNomineeName, setBuyerNomineeName] = useState('');
  const [buyerNomineeRelation, setBuyerNomineeRelation] = useState('Son');
  const [buyerNomineeCnic, setBuyerNomineeCnic] = useState('');

  // Legalities & Checklist
  const [ndcStatus, setNdcStatus] = useState<'Cleared / NDC Issued' | 'Pending Dues' | 'Exempted'>('Cleared / NDC Issued');
  const [originalFileSubmitted, setOriginalFileSubmitted] = useState(true);
  const [biometricVerified, setBiometricVerified] = useState(false);
  const [photographsSubmitted, setPhotographsSubmitted] = useState(true);
  const [stampDutyPaid, setStampDutyPaid] = useState(true);
  const [transferFee, setTransferFee] = useState<number>(75000);
  const [transferFeeReceiptNo, setTransferFeeReceiptNo] = useState<string>(
    `TRCP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [affidavitNo, setAffidavitNo] = useState<string>(
    `STAMP-PB-${Math.floor(100000 + Math.random() * 900000)}`
  );
  const [notes, setNotes] = useState('');

  // Auto set appropriate counter when file changes
  useEffect(() => {
    if (selectedFileObj) {
      if (selectedFileObj.type === 'Cash') {
        setCounterOrBranch(COUNTERS[0]);
      } else {
        setCounterOrBranch(COUNTERS[1]);
      }
      if (selectedFileObj.hasPendingDues) {
        setNdcStatus('Pending Dues');
      } else {
        setNdcStatus('Cleared / NDC Issued');
      }
    }
  }, [selectedFileId]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFileObj) {
      alert('Please select a file to transfer.');
      return;
    }

    if (!buyerFullName || !buyerFatherName || !buyerCnic || !buyerPhone || !buyerAddress) {
      alert('Please fill in required purchaser information (Full Name, Father Name, CNIC, Phone, Address).');
      return;
    }

    if (buyerCnic === selectedFileObj.owner.cnic) {
      alert('The purchaser CNIC cannot be identical to the current registered owner CNIC.');
      return;
    }

    const randApt = Math.floor(1000 + Math.random() * 9000);

    const buyerOwner: OwnerDetails = {
      fullName: buyerFullName,
      fatherOrHusbandName: buyerFatherName,
      cnic: buyerCnic,
      phone: buyerPhone,
      email: buyerEmail,
      address: buyerAddress,
      city: buyerCity,
      nomineeName: buyerNomineeName,
      nomineeRelation: buyerNomineeRelation,
      nomineeCnic: buyerNomineeCnic,
    };

    onSchedule({
      appointmentNo: `APT-${new Date().getFullYear()}-${randApt}`,
      fileId: selectedFileObj.id,
      fileNo: selectedFileObj.fileNo,
      fileType: selectedFileObj.type,
      fileCategoryOrSite: selectedFileObj.categoryOrSite,
      scheduledDate,
      timeSlot,
      counterOrBranch,
      hearingOfficer,
      priority,
      status: 'Scheduled',
      sellerOwner: selectedFileObj.owner,
      buyerOwner,
      ndcStatus,
      originalFileSubmitted,
      biometricVerified,
      photographsSubmitted,
      stampDutyPaid,
      transferFee,
      transferFeeReceiptNo,
      affidavitNo,
      notes,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-950/40">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Schedule File Transfer Hearing</h3>
              <p className="text-xs text-indigo-300">
                Book official date &amp; time slot for biometric verification &amp; ownership mutation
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
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto text-xs">
          {/* Section 1: File Selection & Current Registered Owner */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-600" />
              1. Select File for Ownership Mutation
            </h4>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Choose Registered File <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedFileId}
                onChange={(e) => setSelectedFileId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-none focus:border-indigo-500"
              >
                {allAvailableFiles.map((file) => (
                  <option key={file.id} value={file.id}>
                    [{file.type}] {file.fileNo} — {file.categoryOrSite} | Owner: {file.owner.fullName} ({file.owner.cnic})
                  </option>
                ))}
              </select>
            </div>

            {/* Current Owner Banner */}
            {selectedFileObj && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Current Registered Owner (Seller)</span>
                  <div className="font-bold text-sm text-slate-900 mt-0.5">{selectedFileObj.owner.fullName}</div>
                  <div className="text-slate-500 text-[11px]">S/O: {selectedFileObj.owner.fatherOrHusbandName}</div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">CNIC &amp; Contact</span>
                  <div className="font-mono font-bold text-slate-800 mt-0.5">{selectedFileObj.owner.cnic}</div>
                  <div className="text-slate-500 text-[11px]">{selectedFileObj.owner.phone}</div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Dues &amp; NDC Status</span>
                  {selectedFileObj.hasPendingDues ? (
                    <span className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                      <AlertCircle className="w-3 h-3" />
                      Pending Installment Balance
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" />
                      100% Cleared (NDC Eligible)
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Appointment Date, Time & Hearing Counter */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-600" />
              2. Appointment Schedule &amp; Hearing Directorate
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Scheduled Transfer Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Time Slot <span className="text-red-500">*</span>
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-medium text-slate-800 focus:outline-none focus:border-indigo-500"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Appointment Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Standard">Standard Routine</option>
                  <option value="Urgent Fast-Track">Urgent Fast-Track</option>
                  <option value="Executive / VIP">Executive / VIP</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Hearing Counter</label>
                <select
                  value={counterOrBranch}
                  onChange={(e) => setCounterOrBranch(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 focus:outline-none focus:border-indigo-500"
                >
                  {COUNTERS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Transfer Hearing Officer</label>
                <select
                  value={hearingOfficer}
                  onChange={(e) => setHearingOfficer(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 focus:outline-none focus:border-indigo-500"
                >
                  {HEARING_OFFICERS.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Transferee (Purchaser) Particulars */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-600" />
              3. Transferee Particulars (Incoming Purchaser)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Purchaser Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={buyerFullName}
                  onChange={(e) => setBuyerFullName(e.target.value)}
                  placeholder="e.g. Malik Muhammad Farooq"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Father / Husband Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={buyerFatherName}
                  onChange={(e) => setBuyerFatherName(e.target.value)}
                  placeholder="e.g. Malik Abdul Majeed"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Purchaser CNIC <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={buyerCnic}
                  onChange={(e) => setBuyerCnic(e.target.value)}
                  placeholder="36302-XXXXXXX-X"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Mobile Phone <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="0300-XXXXXXX"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="buyer@domain.com"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  value={buyerCity}
                  onChange={(e) => setBuyerCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Permanent / Mailing Address <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={buyerAddress}
                onChange={(e) => setBuyerAddress(e.target.value)}
                placeholder="House / Street / Colony, City"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            {/* Nominee */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nominee Name</label>
                <input
                  type="text"
                  value={buyerNomineeName}
                  onChange={(e) => setBuyerNomineeName(e.target.value)}
                  placeholder="Nominee Name"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nominee Relation</label>
                <select
                  value={buyerNomineeRelation}
                  onChange={(e) => setBuyerNomineeRelation(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Son">Son</option>
                  <option value="Daughter">Daughter</option>
                  <option value="Wife">Wife</option>
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                  <option value="Brother">Brother</option>
                  <option value="Sister">Sister</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nominee CNIC</label>
                <input
                  type="text"
                  value={buyerNomineeCnic}
                  onChange={(e) => setBuyerNomineeCnic(e.target.value)}
                  placeholder="36302-..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Transfer Legalities & Verification Checklist */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-600" />
              4. Transfer Legalities &amp; Document Checklist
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
                <label className="block font-semibold text-slate-700 mb-1">Fee Challan Receipt #</label>
                <input
                  type="text"
                  value={transferFeeReceiptNo}
                  onChange={(e) => setTransferFeeReceiptNo(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Stamp Paper Affidavit #</label>
                <input
                  type="text"
                  value={affidavitNo}
                  onChange={(e) => setAffidavitNo(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-slate-900 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>
            </div>

            {/* Document Checklist Checkboxes */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                Mandatory Physical Verification Checks
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={originalFileSubmitted}
                    onChange={(e) => setOriginalFileSubmitted(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="font-medium text-slate-700">Original File Intimation Submitted</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={photographsSubmitted}
                    onChange={(e) => setPhotographsSubmitted(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="font-medium text-slate-700">Passport Size Photographs (Seller &amp; Buyer)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={stampDutyPaid}
                    onChange={(e) => setStampDutyPaid(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="font-medium text-slate-700">Stamp Duty &amp; Legal Affidavit Verified</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={biometricVerified}
                    onChange={(e) => setBiometricVerified(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="font-medium text-slate-700">Biometric Thumb Impression Pre-Cleared</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Hearing Notes / Special Instructions</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Overseas power of attorney, biometric witness details..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Footer Action Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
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
              <Calendar className="w-4 h-4" />
              Schedule Transfer Hearing
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
