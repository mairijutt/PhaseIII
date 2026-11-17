import React from 'react';
import { X, Printer } from 'lucide-react';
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
  const sizeInfo = application.installmentPlotSize
    ? PLOT_SIZE_CONFIG[application.installmentPlotSize]
    : null;
  const fileNo = isInstallment ? application.installmentFileNo : application.cashFileNo;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-start sm:items-center justify-center p-2 sm:p-4 print:static print:inset-auto print:overflow-visible print:bg-white print:p-0 print:block">
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 7mm;
          }
          html, body {
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      <div className="bg-white rounded-2xl max-w-[820px] w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[96vh] print:max-w-none print:max-h-none print:shadow-none print:border-none print:rounded-none">
        {/* Top Control Bar (Hidden on Print) */}
        <div className="px-5 py-3 bg-[#293241] text-white flex items-center justify-between border-b border-[#3d5a80] print:hidden shrink-0">
          <div className="flex items-center gap-2">
            <Printer className="w-4 h-4 text-[#98c1d9]" />
            <span className="font-bold text-xs sm:text-sm">
              WECHS Multan Phase III — Official Single-Page Transfer Deed (PDF Ready)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#ee6c4d] hover:bg-[#e05837] text-white font-bold text-xs shadow-md shadow-[#ee6c4d]/25 transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print / Save Single-Page PDF
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Single-Page Printable Official Deed Body */}
        <div
          id="printable-transfer-deed"
          className="p-5 sm:p-7 overflow-y-auto print:p-0 print:overflow-visible bg-white text-[#1e293b]"
        >
          <div className="border-2 border-[#293241] p-4 sm:p-5 print:p-4 space-y-3 bg-white relative">
            {/* Inner subtle legal frame */}
            {/* 1. Formal Deed Header */}
            <div className="flex items-center justify-between gap-4 pb-3 border-b-2 border-[#293241]">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-16 h-16 rounded-xl bg-white p-1 border border-[#98c1d9] flex items-center justify-center shrink-0">
                  <img
                    src="/assets/aistudio/PHASE-III_logo_f401bc18.png"
                    alt="W.E.C.H.S. Multan Phase-III Official Emblem"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#3d5a80]">
                    Cooperative Societies Act 1925 • Reg # 418/M
                  </div>
                  <h1 className="text-[15px] sm:text-[17px] font-black uppercase tracking-tight text-[#293241] font-serif leading-tight">
                    Wapda Employees Cooperative Housing Society
                  </h1>
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#ee6c4d]">
                    Multan Phase III — Official Transfer &amp; Mutation Deed
                  </div>
                  <div className="text-[9px] text-slate-500 mt-0.5">
                    Head Office: Northern Bypass / Bosan Road Complex, Multan • UAN: 061-6512345
                  </div>
                </div>
              </div>

              {/* Right Reference Block */}
              <div className="border border-[#293241] rounded-md overflow-hidden text-[10px] shrink-0 min-w-[175px]">
                <div className="bg-[#293241] text-white px-2.5 py-1 font-bold uppercase tracking-wider text-[9px] flex justify-between">
                  <span>Deed Reference</span>
                  <span>{application.applicationDate}</span>
                </div>
                <div className="p-2 space-y-1 bg-slate-50/70 font-mono">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500 font-sans">App #:</span>
                    <strong className="text-[#293241]">{application.applicationNo}</strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500 font-sans">Token:</span>
                    <strong className="text-[#3d5a80]">{application.tokenNumber || 'DIRECT'}</strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500 font-sans">File #:</span>
                    <strong className="text-[#293241]">{fileNo || 'N/A'}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. File & Challan Particulars Strip */}
            <div className="border border-slate-300 rounded-md overflow-hidden">
              <div className="bg-[#f1f5f9] border-b border-slate-300 px-3 py-1 flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#293241]">
                  1. Property File &amp; Bank Challan Particulars
                </span>
                <span className="text-[10px] font-mono font-bold text-[#293241]">
                  Challan #: <span className="text-[#3d5a80]">{application.transferFeeVoucherNo}</span> • Fee:{' '}
                  <span className="text-[#ee6c4d]">{formatPKR(application.transferFeeAmount)}</span>
                </span>
              </div>
              <div className="grid grid-cols-4 divide-x divide-slate-200 text-[10.5px] bg-white">
                <div className="px-3 py-2">
                  <span className="text-[9px] uppercase text-slate-400 block">File Category</span>
                  <strong className="text-[#293241]">{application.fileCategoryType} File</strong>
                </div>
                <div className="px-3 py-2">
                  <span className="text-[9px] uppercase text-slate-400 block">
                    {isInstallment ? 'Sub-Category Quota' : 'Road Site'}
                  </span>
                  <strong className="text-[#293241]">
                    {isInstallment ? application.installmentCategory : application.cashSite}
                  </strong>
                </div>
                <div className="px-3 py-2">
                  <span className="text-[9px] uppercase text-slate-400 block">
                    {isInstallment ? 'Plot Size' : 'Mozajat (Mauza)'}
                  </span>
                  <strong className="text-[#293241]">
                    {isInstallment
                      ? `${application.installmentPlotSize}${sizeInfo ? ` (${sizeInfo.title})` : ''}`
                      : application.cashMozajat}
                  </strong>
                </div>
                <div className="px-3 py-2">
                  <span className="text-[9px] uppercase text-slate-400 block">File / Reg No.</span>
                  <strong className="font-mono text-[#293241]">{fileNo || 'N/A'}</strong>
                </div>
              </div>
            </div>

            {/* 3. Transferor (Seller) & Transferee (Buyer) Side-by-Side */}
            <div className="grid grid-cols-2 gap-3">
              {/* Seller Card */}
              <div className="border border-slate-300 rounded-md overflow-hidden flex flex-col">
                <div className="bg-[#293241] text-white px-3 py-1 flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider">
                    2. Transferor (Seller)
                  </span>
                  <span className="text-[8.5px] uppercase tracking-wider text-[#98c1d9]">
                    Surrendering Owner
                  </span>
                </div>
                <div className="p-2.5 flex gap-2.5 items-start flex-1 bg-white">
                  <div className="w-[74px] h-[90px] border border-slate-300 rounded bg-slate-50 flex items-center justify-center shrink-0 overflow-hidden">
                    {application.sellerPhotoUrl ? (
                      <img
                        src={application.sellerPhotoUrl}
                        alt="Seller"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[8.5px] text-slate-400 text-center px-1">Seller Photo</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1 text-[10px] leading-tight">
                    <div>
                      <span className="text-[8.5px] uppercase text-slate-400 block">Full Name</span>
                      <strong className="text-[11.5px] text-[#293241] block truncate">
                        {application.sellerName}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[8.5px] uppercase text-slate-400 block">S/O, D/O, W/O</span>
                      <span className="font-semibold text-slate-800 block truncate">
                        {application.sellerFatherOrHusband || '—'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div>
                        <span className="text-[8.5px] uppercase text-slate-400 block">CNIC</span>
                        <strong className="font-mono text-[#293241]">{application.sellerCnic}</strong>
                      </div>
                      <div>
                        <span className="text-[8.5px] uppercase text-slate-400 block">Mobile</span>
                        <span className="font-mono font-semibold text-slate-800">{application.sellerPhone}</span>
                      </div>
                    </div>
                    <div>
                      <span className="text-[8.5px] uppercase text-slate-400 block">Address</span>
                      <span className="text-slate-700 line-clamp-2">{application.sellerAddress}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Buyer Card */}
              <div className="border border-slate-300 rounded-md overflow-hidden flex flex-col">
                <div className="bg-[#3d5a80] text-white px-3 py-1 flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider">
                    3. Transferee (Buyer)
                  </span>
                  <span className="text-[8.5px] uppercase tracking-wider text-[#e0fbfc]">
                    New Allottee
                  </span>
                </div>
                <div className="p-2.5 flex gap-2.5 items-start flex-1 bg-white">
                  <div className="w-[74px] h-[90px] border border-slate-300 rounded bg-slate-50 flex items-center justify-center shrink-0 overflow-hidden">
                    {application.buyerPhotoUrl ? (
                      <img
                        src={application.buyerPhotoUrl}
                        alt="Buyer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[8.5px] text-slate-400 text-center px-1">Buyer Photo</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1 text-[10px] leading-tight">
                    <div>
                      <span className="text-[8.5px] uppercase text-slate-400 block">Full Name</span>
                      <strong className="text-[11.5px] text-[#293241] block truncate">
                        {application.buyerName}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[8.5px] uppercase text-slate-400 block">S/O, D/O, W/O</span>
                      <span className="font-semibold text-slate-800 block truncate">
                        {application.buyerFatherOrHusband || '—'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div>
                        <span className="text-[8.5px] uppercase text-slate-400 block">CNIC</span>
                        <strong className="font-mono text-[#293241]">{application.buyerCnic}</strong>
                      </div>
                      <div>
                        <span className="text-[8.5px] uppercase text-slate-400 block">Mobile</span>
                        <span className="font-mono font-semibold text-slate-800">{application.buyerPhone}</span>
                      </div>
                    </div>
                    <div>
                      <span className="text-[8.5px] uppercase text-slate-400 block">Address</span>
                      <span className="text-slate-700 line-clamp-2">{application.buyerAddress}</span>
                    </div>
                  </div>
                </div>
                <div className="px-2.5 py-1 bg-slate-50 border-t border-slate-200 text-[9.5px] text-slate-600 flex justify-between gap-2">
                  <span className="truncate">
                    <strong>Nominee:</strong> {application.buyerNomineeName || '—'} (
                    {application.buyerNomineeRelation})
                  </span>
                  {application.buyerNomineeCnic && (
                    <span className="font-mono shrink-0">{application.buyerNomineeCnic}</span>
                  )}
                </div>
              </div>
            </div>

            {/* 4. Legal Undertaking & Declaration */}
            <div className="px-3 py-2 rounded-md border border-slate-300 bg-slate-50/70 text-[9.5px] text-slate-700 leading-snug">
              <strong className="text-[#293241] uppercase tracking-wider text-[9px]">
                4. Joint Legal Undertaking:{' '}
              </strong>
              I, the Seller ({application.sellerName}), solemnly affirm that I have willingly transferred all rights, title, and interests of File No.{' '}
              <strong className="font-mono">{fileNo || 'N/A'}</strong> in WECHS Multan Phase III to the Buyer ({application.buyerName}) without any coercion and with clear title. I, the Buyer, hereby accept all terms, society bylaws, and future development charges levied by WECHS Multan.
            </div>

            {/* 5. Physical Ink Thumb Impressions & Signatures (4 Dedicated Boxes) */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-[#293241]">
                5. Physical Ink Thumb Impressions &amp; Signatures (Affixed in Ink)
              </div>

              <div className="grid grid-cols-4 gap-2.5 text-center">
                {/* 1. Seller Ink Thumb */}
                <div className="border-[1.5px] border-[#293241] rounded-md p-2 flex flex-col justify-between h-[108px] bg-white">
                  <span className="text-[8.5px] font-black uppercase tracking-wide text-[#293241]">
                    Seller Ink Thumb
                  </span>
                  <div className="w-14 h-16 border border-dashed border-slate-400 mx-auto rounded flex items-center justify-center text-[8px] text-slate-400">
                    Left Thumb
                  </div>
                  <div className="text-[8.5px] font-bold text-slate-700 truncate border-t border-slate-200 pt-0.5">
                    {application.sellerName}
                  </div>
                </div>

                {/* 2. Seller Signature */}
                <div className="border-[1.5px] border-[#293241] rounded-md p-2 flex flex-col justify-between h-[108px] bg-white">
                  <span className="text-[8.5px] font-black uppercase tracking-wide text-[#293241]">
                    Seller Signature
                  </span>
                  <div className="my-auto text-[8px] text-slate-300 uppercase tracking-widest">
                    Sign Here
                  </div>
                  <div className="border-t border-slate-600 pt-0.5 text-[8.5px] font-bold text-slate-800 truncate">
                    {application.sellerName}
                  </div>
                </div>

                {/* 3. Buyer Ink Thumb */}
                <div className="border-[1.5px] border-[#3d5a80] rounded-md p-2 flex flex-col justify-between h-[108px] bg-white">
                  <span className="text-[8.5px] font-black uppercase tracking-wide text-[#3d5a80]">
                    Buyer Ink Thumb
                  </span>
                  <div className="w-14 h-16 border border-dashed border-slate-400 mx-auto rounded flex items-center justify-center text-[8px] text-slate-400">
                    Left Thumb
                  </div>
                  <div className="text-[8.5px] font-bold text-slate-700 truncate border-t border-slate-200 pt-0.5">
                    {application.buyerName}
                  </div>
                </div>

                {/* 4. Buyer Signature */}
                <div className="border-[1.5px] border-[#3d5a80] rounded-md p-2 flex flex-col justify-between h-[108px] bg-white">
                  <span className="text-[8.5px] font-black uppercase tracking-wide text-[#3d5a80]">
                    Buyer Signature
                  </span>
                  <div className="my-auto text-[8px] text-slate-300 uppercase tracking-widest">
                    Sign Here
                  </div>
                  <div className="border-t border-slate-600 pt-0.5 text-[8.5px] font-bold text-slate-800 truncate">
                    {application.buyerName}
                  </div>
                </div>
              </div>
            </div>

            {/* 6. Bottom Footer: Transfer Manager Signature Only (No Officer Signature) */}
            <div className="pt-2 border-t border-slate-300 flex items-end justify-between gap-6">
              <div className="text-[9px] text-slate-500 space-y-0.5 max-w-sm leading-snug">
                <div className="font-bold text-[#293241] uppercase tracking-wider">
                  WECHS Multan Phase III — Registry &amp; Mutation Record
                </div>
                <div>
                  Printed deed must carry original Seller &amp; Buyer ink thumb impressions and signatures prior to final scanning and archival by the Transfer Manager.
                </div>
              </div>

              <div className="w-64 border-[1.5px] border-[#293241] rounded-md px-3 pt-2 pb-2 flex flex-col justify-between h-20 bg-slate-50/50 text-center shrink-0">
                <span className="text-[8.5px] font-black uppercase tracking-wider text-[#293241]">
                  Transfer Manager Signature &amp; Seal
                </span>
                <div className="border-t border-slate-600 pt-1 text-[9px] font-bold text-[#293241]">
                  {application.managerFinalizedBy || 'Transfer Manager'} — Authorized Sign
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

