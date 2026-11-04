import React, { useState, useEffect } from 'react';
import { X, Banknote, MapPin, Check } from 'lucide-react';
import { CashFile, CashFileSite } from '../types';
import { formatPKR } from '../services/storageService';

interface CashFileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (file: CashFile) => void;
  initialFile?: CashFile | null;
}

const COMMON_MOZAJAT = [
  'Mauza Bosan',
  'Mauza Mattital',
  'Mauza Durana Langana',
  'Mauza Alamgir',
  'Mauza Jahangirabad',
  'Mauza Bahauddin Pur',
  'Mauza Kotla',
  'Mauza Lutafabad',
  'Mauza Nawabpur',
  'Mauza Khanewal Road Sector',
];

export const CashFileModal: React.FC<CashFileModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialFile,
}) => {
  const [site, setSite] = useState<string>('Bosan Road');
  const [mozajat, setMozajat] = useState<string>('Mauza Bosan');
  const [fileNo, setFileNo] = useState<string>('');
  const [khasraNo, setKhasraNo] = useState<string>('');
  const [khatoniNo, setKhatoniNo] = useState<string>('');
  const [khewatNo, setKhewatNo] = useState<string>('');
  const [sizeDescription, setSizeDescription] = useState<string>('10 Marla');
  const [marlas, setMarlas] = useState<number>(10);
  const [dimensions, setDimensions] = useState<string>('35 x 65 ft');
  const [bookingDate, setBookingDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Financials
  const [totalCashPrice, setTotalCashPrice] = useState<number>(4500000);
  const [tokenOrBayanaPaid, setTokenOrBayanaPaid] = useState<number>(4500000);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Bank Pay Order' | 'Cross Cheque' | 'Wire Transfer'>('Bank Pay Order');
  const [bankReference, setBankReference] = useState<string>('');
  const [receiptNo, setReceiptNo] = useState<string>('');
  const [registryIntiqalStatus, setRegistryIntiqalStatus] = useState<CashFile['registryIntiqalStatus']>('In Process');
  const [possessionStatus, setPossessionStatus] = useState<CashFile['possessionStatus']>('Open File');
  const [notes, setNotes] = useState<string>('');

  // Buyer
  const [fullName, setFullName] = useState<string>('');
  const [fatherOrHusbandName, setFatherOrHusbandName] = useState<string>('');
  const [cnic, setCnic] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [altPhone, setAltPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [city, setCity] = useState<string>('Multan');
  const [nomineeName, setNomineeName] = useState<string>('');
  const [nomineeRelation, setNomineeRelation] = useState<string>('Son');
  const [nomineeCnic, setNomineeCnic] = useState<string>('');

  // Auto file number generation when site changes for new files
  useEffect(() => {
    if (!initialFile) {
      let prefix = 'CF-BOS';
      if (site.toLowerCase().includes('khanewal')) prefix = 'CF-KHW';
      else if (site.toLowerCase().includes('mattital') || site.toLowerCase().includes('matttal')) prefix = 'CF-MAT';
      const randNum = Math.floor(100 + Math.random() * 900);
      setFileNo(`${prefix}-0${randNum}`);
      setReceiptNo(`CRCP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
    }
  }, [site, initialFile]);

  // Load initial if editing
  useEffect(() => {
    if (initialFile) {
      setSite(initialFile.site);
      setMozajat(initialFile.mozajat);
      setFileNo(initialFile.fileNo);
      setKhasraNo(initialFile.khasraNo || '');
      setKhatoniNo(initialFile.khatoniNo || '');
      setKhewatNo(initialFile.khewatNo || '');
      setSizeDescription(initialFile.sizeDescription);
      setMarlas(initialFile.marlas);
      setDimensions(initialFile.dimensions || '');
      setBookingDate(initialFile.bookingDate);
      setTotalCashPrice(initialFile.totalCashPrice);
      setTokenOrBayanaPaid(initialFile.tokenOrBayanaPaid);
      setPaymentMethod(initialFile.paymentMethod);
      setBankReference(initialFile.bankReference || '');
      setReceiptNo(initialFile.receiptNo);
      setRegistryIntiqalStatus(initialFile.registryIntiqalStatus);
      setPossessionStatus(initialFile.possessionStatus);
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

  const remainingCash = Math.max(0, totalCashPrice - tokenOrBayanaPaid);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!fileNo || !site || !mozajat || !fullName || !cnic || !phone) {
      alert('Please fill in required fields: File No, Site, Mozajat, Buyer Name, CNIC, Phone.');
      return;
    }

    const newRecord: CashFile = {
      id: initialFile ? initialFile.id : `cash-${Date.now()}`,
      fileNo,
      site,
      mozajat,
      khasraNo,
      khatoniNo,
      khewatNo,
      sizeDescription,
      marlas,
      dimensions,
      bookingDate,
      totalCashPrice,
      tokenOrBayanaPaid,
      remainingCashPayable: remainingCash,
      paymentClearanceDate: remainingCash === 0 ? bookingDate : undefined,
      paymentMethod,
      bankReference,
      receiptNo,
      registryIntiqalStatus,
      possessionStatus,
      status: remainingCash === 0 ? 'Complete' : 'Active',
      notes,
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
      createdAt: initialFile ? initialFile.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(newRecord);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-teal-600 flex items-center justify-center">
              <Banknote className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {initialFile ? 'Edit Cash File' : 'Create New Cash File'}
              </h3>
              <p className="text-xs text-slate-400">
                Sites: Khanewal Road, Mattital Road, Bosan Road | Mozajat (Mauza Revenue Land)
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
          {/* Section 1: Site Location & Mozajat */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-600" />
              1. Site Location &amp; Mozajat (Revenue Mauza)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Site Selection */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Site / Main Road <span className="text-red-500">*</span>
                </label>
                <div className="space-y-1">
                  {(['Khanewal Road', 'Mattital Road', 'Bosan Road'] as const).map((s) => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => setSite(s)}
                      className={`w-full py-1.5 px-3 rounded-lg text-left text-xs font-bold border transition flex items-center justify-between ${
                        site === s
                          ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span>{s}</span>
                      {site === s && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mozajat Input & Suggestions */}
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Mozajat (Mauza Name) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={mozajat}
                  onChange={(e) => setMozajat(e.target.value)}
                  placeholder="e.g. Mauza Bosan, Mauza Durana Langana..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold text-slate-900 focus:outline-none focus:border-teal-500"
                  required
                />
                <div className="mt-2">
                  <span className="text-[10px] text-slate-400 block mb-1">Quick Select Common Mozajat:</span>
                  <div className="flex flex-wrap gap-1">
                    {COMMON_MOZAJAT.slice(0, 6).map((m) => (
                      <button
                        type="button"
                        key={m}
                        onClick={() => setMozajat(m)}
                        className={`text-[10px] px-2 py-0.5 rounded border transition ${
                          mozajat === m
                            ? 'bg-teal-50 text-teal-800 border-teal-300 font-bold'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Land Records: Khasra, Khatoni, Khewat */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">File No <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={fileNo}
                  onChange={(e) => setFileNo(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold text-slate-900 focus:outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Khasra No.</label>
                <input
                  type="text"
                  value={khasraNo}
                  onChange={(e) => setKhasraNo(e.target.value)}
                  placeholder="e.g. 342/1-4"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-slate-800 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Khatoni No.</label>
                <input
                  type="text"
                  value={khatoniNo}
                  onChange={(e) => setKhatoniNo(e.target.value)}
                  placeholder="e.g. 88/19"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-slate-800 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Khewat No.</label>
                <input
                  type="text"
                  value={khewatNo}
                  onChange={(e) => setKhewatNo(e.target.value)}
                  placeholder="e.g. 45"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-slate-800 focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>

            {/* Plot Dimensions & Marlas */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Plot Area Title</label>
                <input
                  type="text"
                  value={sizeDescription}
                  onChange={(e) => setSizeDescription(e.target.value)}
                  placeholder="e.g. 1 Kanal (20 Marla)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Area in Marlas</label>
                <input
                  type="number"
                  step="0.5"
                  value={marlas}
                  onChange={(e) => setMarlas(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold text-slate-800 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Dimensions</label>
                <input
                  type="text"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  placeholder="e.g. 50 x 90 ft"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Cash Financial Deal */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-600" />
              2. Cash Deal Particulars &amp; Payment Mode
            </h4>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Total Cash Deal Price <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={totalCashPrice}
                    onChange={(e) => setTotalCashPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold text-slate-900 focus:outline-none focus:border-teal-500"
                    required
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">{formatPKR(totalCashPrice)}</span>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Token / Bayana Received <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={tokenOrBayanaPaid}
                    onChange={(e) => setTokenOrBayanaPaid(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold text-teal-700 focus:outline-none focus:border-teal-500"
                    required
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">{formatPKR(tokenOrBayanaPaid)}</span>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Remaining Balance Payable
                  </label>
                  <div className="px-3 py-2 rounded-lg bg-white border border-slate-300 font-bold text-amber-700">
                    {formatPKR(remainingCash)}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    {remainingCash === 0 ? 'Full Payment Cleared' : 'Balance Pending'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 focus:outline-none focus:border-teal-500"
                  >
                    <option value="Bank Pay Order">Bank Pay Order</option>
                    <option value="Cash">Cash at Counter</option>
                    <option value="Cross Cheque">Cross Cheque</option>
                    <option value="Wire Transfer">Wire / RTGS Transfer</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Bank Reference / Cheque No.</label>
                  <input
                    type="text"
                    value={bankReference}
                    onChange={(e) => setBankReference(e.target.value)}
                    placeholder="e.g. PO-HBL-19283 Cantt"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Receipt No.</label>
                  <input
                    type="text"
                    value={receiptNo}
                    onChange={(e) => setReceiptNo(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold text-slate-800 focus:outline-none focus:border-teal-500"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Legal Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Registry / Intiqal Status</label>
                <select
                  value={registryIntiqalStatus}
                  onChange={(e) => setRegistryIntiqalStatus(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 focus:outline-none focus:border-teal-500"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Process">In Process (Sub-Registrar)</option>
                  <option value="Registered / Intiqal Complete">Registered / Intiqal Complete</option>
                  <option value="Fard Issued">Fard Issued</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Possession Status</label>
                <select
                  value={possessionStatus}
                  onChange={(e) => setPossessionStatus(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 focus:outline-none focus:border-teal-500"
                >
                  <option value="Open File">Open File</option>
                  <option value="Demarcated">Demarcated</option>
                  <option value="Possession Handed Over">Possession Handed Over</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Buyer Details */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-600" />
              3. Buyer / Allottee Particulars
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Buyer Full Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Haji Abdul Ghafoor"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Father / Husband Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={fatherOrHusbandName}
                  onChange={(e) => setFatherOrHusbandName(e.target.value)}
                  placeholder="e.g. Haji Karam Elahi"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">CNIC No. <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={cnic}
                  onChange={(e) => setCnic(e.target.value)}
                  placeholder="e.g. 36302-0941830-1"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-slate-800 focus:outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone Number <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Address <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street / Colony, Multan"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nominee Name</label>
                <input
                  type="text"
                  value={nomineeName}
                  onChange={(e) => setNomineeName(e.target.value)}
                  placeholder="e.g. Muhammad Usman"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Notes */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Notes / Land Identification</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Near main road turning, adjacent to government canal, direct registry from original owner..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-teal-500"
            />
          </div>

          {/* Footer */}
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
              className="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold shadow-md shadow-teal-900/20 transition flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              {initialFile ? 'Update Cash File' : 'Save & Register Cash File'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
