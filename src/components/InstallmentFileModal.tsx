import React, { useState, useEffect } from 'react';
import { X, Layers, Calculator, UserCheck, ShieldCheck, Check } from 'lucide-react';
import { InstallmentFile, InstallmentCategory, PlotSize, PLOT_SIZE_CONFIG, Installment } from '../types';
import { formatPKR } from '../services/storageService';

interface InstallmentFileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (file: InstallmentFile) => void;
  initialFile?: InstallmentFile | null;
}

export const InstallmentFileModal: React.FC<InstallmentFileModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialFile,
}) => {
  const [category, setCategory] = useState<InstallmentCategory>('Wapda');
  const [size, setSize] = useState<PlotSize>('A20');
  const [fileNo, setFileNo] = useState('');
  const [membershipNo, setMembershipNo] = useState('');
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().split('T')[0]);
  const [totalPrice, setTotalPrice] = useState<number>(8500000);
  const [downPayment, setDownPayment] = useState<number>(1700000);
  const [installmentCount, setInstallmentCount] = useState<number>(8);
  const [installmentFrequency, setInstallmentFrequency] = useState<'Quarterly' | 'Monthly' | 'Bi-Annual'>('Quarterly');
  const [notes, setNotes] = useState('');

  // Owner details
  const [fullName, setFullName] = useState('');
  const [fatherOrHusbandName, setFatherOrHusbandName] = useState('');
  const [cnic, setCnic] = useState('');
  const [phone, setPhone] = useState('');
  const [altPhone, setAltPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Multan');
  const [nomineeName, setNomineeName] = useState('');
  const [nomineeRelation, setNomineeRelation] = useState('Son');
  const [nomineeCnic, setNomineeCnic] = useState('');

  // Auto-generate file prefix on category or size change if new file
  useEffect(() => {
    if (!initialFile) {
      const catCode = category === 'Wapda' ? 'WPD' : category === 'Mapco' ? 'MPC' : category === 'Govt' ? 'GVT' : 'GP';
      const randNum = Math.floor(100 + Math.random() * 900);
      setFileNo(`${catCode}-${size}-0${randNum}`);
      setMembershipNo(`MS-${catCode}-${Math.floor(1000 + Math.random() * 9000)}`);

      // Set standard default pricing based on size
      if (size === 'A20') {
        setTotalPrice(8500000);
        setDownPayment(1700000);
      } else if (size === 'B10') {
        setTotalPrice(4800000);
        setDownPayment(1200000);
      } else if (size === 'C7') {
        setTotalPrice(3500000);
        setDownPayment(700000);
      } else if (size === 'D5') {
        setTotalPrice(2600000);
        setDownPayment(500000);
      }
    }
  }, [category, size, initialFile]);

  // Load existing file data if editing
  useEffect(() => {
    if (initialFile) {
      setCategory(initialFile.category);
      setSize(initialFile.size);
      setFileNo(initialFile.fileNo);
      setMembershipNo(initialFile.membershipNo);
      setBookingDate(initialFile.bookingDate);
      setTotalPrice(initialFile.totalPrice);
      setDownPayment(initialFile.downPayment);
      setInstallmentCount(initialFile.installmentCount);
      setInstallmentFrequency(initialFile.installmentFrequency);
      setNotes(initialFile.notes || '');

      setFullName(initialFile.currentOwner.fullName);
      setFatherOrHusbandName(initialFile.currentOwner.fatherOrHusbandName);
      setCnic(initialFile.currentOwner.cnic);
      setPhone(initialFile.currentOwner.phone);
      setAltPhone(initialFile.currentOwner.altPhone || '');
      setEmail(initialFile.currentOwner.email || '');
      setAddress(initialFile.currentOwner.address);
      setCity(initialFile.currentOwner.city);
      setNomineeName(initialFile.currentOwner.nomineeName);
      setNomineeRelation(initialFile.currentOwner.nomineeRelation);
      setNomineeCnic(initialFile.currentOwner.nomineeCnic || '');
    }
  }, [initialFile]);

  if (!isOpen) return null;

  const remainingBalance = Math.max(0, totalPrice - downPayment);
  const perInstallmentAmount = installmentCount > 0 ? Math.round(remainingBalance / installmentCount) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!fileNo || !fullName || !cnic || !phone || !address) {
      alert('Please fill in all required fields (File No, Full Name, CNIC, Phone, Address).');
      return;
    }

    // Build or preserve installments
    let installments: Installment[] = initialFile ? [...initialFile.installments] : [];

    if (!initialFile || installments.length === 0) {
      // Create fresh installment schedule
      const monthsToAdd = installmentFrequency === 'Monthly' ? 1 : installmentFrequency === 'Bi-Annual' ? 6 : 3;

      // Down payment record
      installments.push({
        id: `inst-${Date.now()}-0`,
        installmentNo: 0,
        title: 'Down Payment / Booking Advance',
        dueDate: bookingDate,
        amountDue: downPayment,
        amountPaid: downPayment,
        paidDate: bookingDate,
        paymentMethod: 'Bank Pay Order',
        bankName: 'Official Society Account',
        receiptNo: `RCP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        status: 'Paid',
      });

      // Subsequent installments
      const baseDate = new Date(bookingDate);
      for (let i = 1; i <= installmentCount; i++) {
        const nextDate = new Date(baseDate);
        nextDate.setMonth(nextDate.getMonth() + i * monthsToAdd);
        const dateStr = nextDate.toISOString().split('T')[0];

        installments.push({
          id: `inst-${Date.now()}-${i}`,
          installmentNo: i,
          title: i === installmentCount ? `${i}th & Final Possession Installment` : `${i}th Installment`,
          dueDate: dateStr,
          amountDue: perInstallmentAmount,
          amountPaid: 0,
          status: 'Pending',
        });
      }
    }

    const newRecord: InstallmentFile = {
      id: initialFile ? initialFile.id : `inst-${Date.now()}`,
      fileNo,
      membershipNo,
      category,
      size,
      bookingDate,
      totalPrice,
      downPayment,
      installmentCount,
      installmentFrequency,
      installments,
      currentOwner: {
        fullName,
        fatherOrHusbandName,
        cnic,
        phone,
        altPhone,
        email,
        address,
        city,
        nomineeName,
        nomineeRelation,
        nomineeCnic,
      },
      transferHistory: initialFile ? initialFile.transferHistory : [],
      status: initialFile ? initialFile.status : 'Active',
      notes,
      createdAt: initialFile ? initialFile.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(newRecord);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {initialFile ? 'Edit Installment File' : 'Create New Installment File'}
              </h3>
              <p className="text-xs text-slate-400">
                Wapda, Mapco, Govt &amp; General Public Quotas | Sizes A20, B10, C7, D5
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

        {/* Modal Form Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto text-xs">
          {/* Section 1: Quota Category & Plot Size Selection */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              1. File Category &amp; Plot Size
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Category */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  File Quota Category <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['Wapda', 'Mapco', 'Govt', 'General Public'] as InstallmentCategory[]).map((cat) => (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`py-2 px-3 rounded-lg font-bold text-center border transition ${
                        category === cat
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Plot Size */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Plot Size <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['A20', 'B10', 'C7', 'D5'] as PlotSize[]).map((sz) => {
                    const info = PLOT_SIZE_CONFIG[sz];
                    return (
                      <button
                        type="button"
                        key={sz}
                        onClick={() => setSize(sz)}
                        className={`py-2 px-2 rounded-lg text-left border transition ${
                          size === sz
                            ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div className="font-bold flex items-center justify-between">
                          <span>{sz}</span>
                          <span className="text-[10px] opacity-75">{info.marlas}M</span>
                        </div>
                        <div className="text-[10px] opacity-80 truncate">{info.title}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: File Numbers & Pricing Schedule */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              2. File Numbers &amp; Payment Schedule
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  File No. <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={fileNo}
                  onChange={(e) => setFileNo(e.target.value)}
                  placeholder="e.g. WPD-A20-0104"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Membership / Reg No.
                </label>
                <input
                  type="text"
                  value={membershipNo}
                  onChange={(e) => setMembershipNo(e.target.value)}
                  placeholder="e.g. MS-WPD-8491"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-slate-800 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Booking Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
            </div>

            {/* Financial Calculator Row */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Total Plot Price (PKR) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={totalPrice}
                    onChange={(e) => setTotalPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                    required
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">{formatPKR(totalPrice)}</span>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Down Payment (PKR) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={downPayment}
                    onChange={(e) => setDownPayment(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold text-emerald-700 focus:outline-none focus:border-emerald-500"
                    required
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">{formatPKR(downPayment)}</span>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Installments Count
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={36}
                    value={installmentCount}
                    onChange={(e) => setInstallmentCount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold text-slate-800 focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Default 8 quarters</span>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Frequency
                  </label>
                  <select
                    value={installmentFrequency}
                    onChange={(e) => setInstallmentFrequency(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 bg-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Quarterly">Quarterly (3 Months)</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Bi-Annual">Bi-Annual (6 Months)</option>
                  </select>
                </div>
              </div>

              {/* Live Calculator Summary */}
              <div className="flex flex-wrap items-center justify-between text-[11px] pt-2 border-t border-slate-200 text-slate-600">
                <span>
                  Remaining Balance: <strong className="text-slate-900">{formatPKR(remainingBalance)}</strong>
                </span>
                <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                  ~ {formatPKR(perInstallmentAmount)} per installment ({installmentCount} installments)
                </span>
              </div>
            </div>
          </div>

          {/* Section 3: Allottee / Member Details */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              3. Member / Allottee Particulars
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Muhammad Tariq"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Father / Husband Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={fatherOrHusbandName}
                  onChange={(e) => setFatherOrHusbandName(e.target.value)}
                  placeholder="e.g. Chaudhry Abdul Rehman"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  CNIC No. <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={cnic}
                  onChange={(e) => setCnic(e.target.value)}
                  placeholder="e.g. 36302-1234567-1"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-slate-800 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Mobile Phone <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="member@domain.com"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Permanent / Mailing Address <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House / Street / Colony, City"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-emerald-500"
                required
              />
            </div>

            {/* Nominee details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nominee / Next of Kin Name
                </label>
                <input
                  type="text"
                  value={nomineeName}
                  onChange={(e) => setNomineeName(e.target.value)}
                  placeholder="e.g. Bilal Tariq"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nominee Relation
                </label>
                <select
                  value={nomineeRelation}
                  onChange={(e) => setNomineeRelation(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 focus:outline-none focus:border-emerald-500"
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
                <label className="block font-semibold text-slate-700 mb-1">
                  Nominee CNIC
                </label>
                <input
                  type="text"
                  value={nomineeCnic}
                  onChange={(e) => setNomineeCnic(e.target.value)}
                  placeholder="36302-..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono text-slate-800 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Remarks / Special Conditions */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              File Remarks / Location Specifications
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Near Main Boulevard, Sector B, corner category with park facing..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Footer Action Buttons */}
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
              {initialFile ? 'Update Installment File' : 'Save & Register File'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
