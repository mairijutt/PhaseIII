import React from 'react';
import { X, Printer, Building2, CheckCircle2, ShieldCheck, Fingerprint } from 'lucide-react';
import { TransferApplication, PLOT_SIZE_CONFIG } from '../../types';
import { formatPKR } from '../../services/storageService';

interface PrintTransferApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  application: TransferApplication;
}

export const PrintTransferApplicationModal: React.FC<PrintTransferApplicationModalProps> = ({
  isOpen,
  onClose,
  application,
}) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const isInstallment = application.fileCategoryType === 'Installment';
  const sizeInfo = application.installmentPlotSize ? PLOT_SIZE_CONFIG[application.installmentPlotSize] : null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 print:p-0 print:bg-white print:fixed print:inset-0">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[96vh] print:max-h-none print:shadow-none print:border-none">
        {/* Top Control Bar (Hidden on Print) */}
        <div className="px-6 py-3.5 bg-[#293241] text-white flex items-center justify-between border-b border-[#3d5a80] print:hidden shrink-0">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-[#98c1d9]" />
            <span className="font-bold text-sm">
              WECHS Multan Phase III - Official Transfer Deed &amp; Application Form
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#ee6c4d] hover:bg-[#e05837] text-white font-bold text-xs shadow-md shadow-[#ee6c4d]/25 transition"
            >
              <Printer className="w-4 h-4" />
              Print / Save as PDF
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-8 sm:p-10 overflow-y-auto print:p-0 print:overflow-visible space-y-5 text-xs text-slate-900 leading-normal">
          {/* Header & Emblem */}
          <div className="text-center pb-4 border-b-2 border-slate-900 space-y-2">
            <div className="flex justify-center mb-3">
              <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-2xl bg-white p-2 border-2 border-[#98c1d9] shadow-sm flex items-center justify-center">
                <img
                  src="/assets/aistudio/PHASE-III_logo_f401bc18.png"
                  alt="W.E.C.H.S. Multan Phase-III Official Emblem"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
            <div className="text-[10px] uppercase font-bold tracking-widest text-[#3d5a80]">
              Registered Under Cooperative Societies Act 1925 • Reg # 418/M
            </div>
            <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-[#293241] font-serif">
              WAPDA EMPLOYEES COOPERATIVE HOUSING SOCIETY (WECHS) MULTAN
            </h1>
            <h2 className="text-sm font-black text-[#3d5a80] uppercase tracking-wider">
              PHASE III TRANSFER &amp; MUTATION APPLICATION DEED
            </h2>
            <p className="text-[10px] text-slate-500">
              Society Head Office: Northern Bypass / Bosan Road Complex, Multan • Phone: 061-6512345
            </p>
          </div>

          {/* Reference Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 rounded-lg bg-slate-100 border border-slate-300 font-mono text-[11px]">
            <div>
              <span className="text-slate-500 block text-[9px] uppercase">Application No:</span>
              <strong className="text-slate-900">{application.applicationNo}</strong>
            </div>
            <div>
              <span className="text-slate-500 block text-[9px] uppercase">Token / Slot:</span>
              <strong className="text-emerald-800">{application.tokenNumber || 'DIRECT-COUNTER'}</strong>
            </div>
            <div>
              <span className="text-slate-500 block text-[9px] uppercase">Transfer Date:</span>
              <strong>{application.applicationDate}</strong>
            </div>
            <div>
              <span className="text-slate-500 block text-[9px] uppercase">Officer Counter:</span>
              <strong>{application.counterName}</strong>
            </div>
          </div>

          {/* Plot & File Specifications */}
          <div className="border border-slate-300 rounded-lg p-3 bg-slate-50/70 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600 pb-1 border-b border-slate-200">
              1. Plot &amp; File Category Particulars
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-[11px]">
              <div>
                <span className="text-slate-500 block">File Type:</span>
                <strong className="text-emerald-800 font-bold">{application.fileCategoryType} File</strong>
              </div>
              <div>
                <span className="text-slate-500 block">
                  {isInstallment ? 'Quota Category:' : 'Road Site:'}
                </span>
                <strong>{isInstallment ? application.installmentCategory : application.cashSite}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">
                  {isInstallment ? 'Size (Marla):' : 'Mozajat (Mauza):'}
                </span>
                <strong>
                  {isInstallment
                    ? `${application.installmentPlotSize} (${sizeInfo?.title})`
                    : application.cashMozajat}
                </strong>
              </div>
              <div>
                <span className="text-slate-500 block">File / Membership No:</span>
                <strong className="font-mono text-sm text-slate-950">
                  {isInstallment ? application.installmentFileNo : application.cashFileNo}
                </strong>
              </div>
            </div>
          </div>

          {/* Seller Section */}
          <div className="border border-slate-300 rounded-lg p-3 space-y-2">
            <div className="flex justify-between items-center pb-1 border-b border-slate-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                2. Transferor Particulars (Seller / Surrendering Owner)
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                Voucher #{application.transferFeeVoucherNo} (Fee: {formatPKR(application.transferFeeAmount)})
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="w-24 h-28 border border-slate-300 bg-slate-100 flex flex-col items-center justify-center shrink-0 rounded overflow-hidden">
                {application.sellerPhotoUrl ? (
                  <img src={application.sellerPhotoUrl} alt="Seller" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[9px] text-slate-400 text-center px-1">Seller Photo</span>
                )}
              </div>

              <div className="flex-1 grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-500 block">Seller Full Name:</span>
                  <strong className="text-slate-900 text-sm">{application.sellerName}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">S/O, D/O, W/O:</span>
                  <strong>{application.sellerFatherOrHusband}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">ID Card No (CNIC):</span>
                  <strong className="font-mono text-slate-900">{application.sellerCnic}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Mobile Number:</span>
                  <strong className="font-mono">{application.sellerPhone}</strong>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500 block">Residential Address:</span>
                  <span>{application.sellerAddress}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Buyer Section */}
          <div className="border border-slate-300 rounded-lg p-3 space-y-2">
            <div className="flex justify-between items-center pb-1 border-b border-slate-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                3. Transferee Particulars (Buyer / New Allottee)
              </span>
              <span className="text-[10px] text-slate-500 font-medium">
                Nominee: {application.buyerNomineeName} ({application.buyerNomineeRelation})
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="w-24 h-28 border border-slate-300 bg-slate-100 flex flex-col items-center justify-center shrink-0 rounded overflow-hidden">
                {application.buyerPhotoUrl ? (
                  <img src={application.buyerPhotoUrl} alt="Buyer" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[9px] text-slate-400 text-center px-1">Buyer Photo</span>
                )}
              </div>

              <div className="flex-1 grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-500 block">Buyer Full Name:</span>
                  <strong className="text-slate-900 text-sm">{application.buyerName}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">S/O, D/O, W/O:</span>
                  <strong>{application.buyerFatherOrHusband}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">ID Card No (CNIC):</span>
                  <strong className="font-mono text-slate-900">{application.buyerCnic}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Mobile Number:</span>
                  <strong className="font-mono">{application.buyerPhone}</strong>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500 block">Residential Address:</span>
                  <span>{application.buyerAddress}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Legal Declarations */}
          <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 text-[10px] text-slate-600 leading-tight space-y-1">
            <p>
              <strong>Declaration:</strong> I, the seller, hereby solemnly affirm that I have sold all rights, title, and interests of the aforementioned file in WECHS Multan Phase III to the buyer without any coercion. I, the buyer, hereby agree to abide by all the rules, bylaws, and future development charges levied by the society.
            </p>
          </div>

          {/* Physical Thumb Impression & Signature Boxes */}
          <div className="pt-2">
            <div className="text-[11px] font-black uppercase tracking-wider text-slate-900 mb-2">
              4. Biometric Thumb Impressions &amp; Physical Signatures (To be affixed in person)
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              {/* Box 1: Seller */}
              <div className="border-2 border-slate-800 rounded-lg p-2 flex flex-col justify-between h-40 bg-white">
                <span className="text-[9px] font-bold uppercase text-slate-700">
                  Seller Left Thumb
                </span>
                <div className="w-16 h-20 border border-dashed border-slate-300 mx-auto rounded flex items-center justify-center text-[8px] text-slate-400">
                  Thumb Impression
                </div>
                <div className="border-t border-slate-400 pt-1 text-[9px] font-bold text-slate-800">
                  Seller Signature
                </div>
              </div>

              {/* Box 2: Buyer */}
              <div className="border-2 border-slate-800 rounded-lg p-2 flex flex-col justify-between h-40 bg-white">
                <span className="text-[9px] font-bold uppercase text-slate-700">
                  Buyer Left Thumb
                </span>
                <div className="w-16 h-20 border border-dashed border-slate-300 mx-auto rounded flex items-center justify-center text-[8px] text-slate-400">
                  Thumb Impression
                </div>
                <div className="border-t border-slate-400 pt-1 text-[9px] font-bold text-slate-800">
                  Buyer Signature
                </div>
              </div>

              {/* Box 3: Transfer Officer */}
              <div className="border-2 border-slate-800 rounded-lg p-2 flex flex-col justify-between h-40 bg-white">
                <span className="text-[9px] font-bold uppercase text-slate-700">
                  Attesting Officer
                </span>
                <div className="my-auto text-[10px] font-medium text-slate-600">
                  <div>{application.transferOfficerName}</div>
                  <div className="text-[9px] text-slate-400">{application.counterName}</div>
                </div>
                <div className="border-t border-slate-400 pt-1 text-[9px] font-bold text-slate-800">
                  Signature &amp; Stamp
                </div>
              </div>

              {/* Box 4: Secretary / President Approval */}
              <div className="border-2 border-slate-800 rounded-lg p-2 flex flex-col justify-between h-40 bg-white">
                <span className="text-[9px] font-bold uppercase text-slate-700">
                  Society Management
                </span>
                <div className="w-16 h-16 border-2 border-dashed border-slate-300 rounded-full mx-auto flex items-center justify-center text-[8px] text-slate-400 uppercase font-bold rotate-[-12deg]">
                  WECHS Seal
                </div>
                <div className="border-t border-slate-400 pt-1 text-[9px] font-bold text-slate-800">
                  Secretary / President
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
