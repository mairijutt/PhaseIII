import React from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Award,
} from 'lucide-react';
import { InstallmentFile, PLOT_SIZE_CONFIG, TransferApplication } from '../types';
import { formatPKR } from '../services/storageService';
import { FileArchivedDocumentsSection } from './FileArchivedDocumentsSection';

interface InstallmentFileDetailProps {
  file: InstallmentFile;
  transferApplications?: TransferApplication[];
  onBack: () => void;
  onViewCertificate?: () => void;
  onViewTransferApp?: (app: TransferApplication) => void;
}

export const InstallmentFileDetail: React.FC<InstallmentFileDetailProps> = ({
  file,
  transferApplications = [],
  onBack,
  onViewCertificate,
  onViewTransferApp,
}) => {
  const sizeInfo = PLOT_SIZE_CONFIG[file.size];

  return (
    <div className="space-y-6">
      {/* Top Navigation & Actions Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xl font-extrabold text-slate-900">
                {file.fileNo}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 text-sky-800 border border-sky-200">
                Category: Installment ({file.category})
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  file.status === 'Complete'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : file.status === 'Transferred'
                    ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}
              >
                {file.status}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Membership: <strong className="font-mono text-slate-700">{file.membershipNo || 'Pending'}</strong> • Registration Date: {file.bookingDate}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {onViewCertificate && (
            <button
              onClick={onViewCertificate}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#ee6c4d] hover:bg-[#e05837] text-white font-semibold text-xs shadow-sm transition"
            >
              <Award className="w-3.5 h-3.5" />
              File Certificate
            </button>
          )}
        </div>
      </div>

      {/* File Category & Specifications Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            File Category &amp; Quota
          </span>
          <div className="text-xl font-bold text-slate-900 mt-1">
            {file.category}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">
            Installment Category (Wapda / Mapco / Govt / General Public)
          </span>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Plot Size Designation
          </span>
          <div className="text-xl font-bold text-slate-900 mt-1">
            {file.size} ({sizeInfo?.title})
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">
            {sizeInfo?.marlas} Marla • {sizeInfo?.typicalDimensions}
          </span>
        </div>

        <div className="bg-slate-900 rounded-xl p-4 text-white shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Transfer Eligibility
            </span>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
              Verified
            </span>
          </div>
          <div className="mt-2">
            <div className="text-base font-bold text-white">Transfer Ready</div>
            <div className="text-[11px] text-emerald-400">Eligible via Transfer Schedule</div>
          </div>
        </div>
      </div>

      {/* Owner & Nominee Details Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100 flex items-center justify-between">
          <span>Allottee &amp; Nominee Particulars</span>
          <span className="text-xs text-slate-400 font-normal">Official Registered Records</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          {/* Column 1: Member Info */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Member Name
            </span>
            <div className="font-bold text-sm text-slate-900">{file.currentOwner.fullName}</div>
            <div className="text-slate-600">
              S/O, D/O: <strong>{file.currentOwner.fatherOrHusbandName}</strong>
            </div>
            <div className="text-slate-600 font-mono">
              CNIC: <strong>{file.currentOwner.cnic}</strong>
            </div>
          </div>

          {/* Column 2: Contact & Address */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Contact &amp; Location
            </span>
            <div className="text-slate-700">
              Phone: <strong>{file.currentOwner.phone}</strong>
            </div>
            {file.currentOwner.email && (
              <div className="text-slate-600">Email: {file.currentOwner.email}</div>
            )}
            <div className="text-slate-600">
              Address: {file.currentOwner.address}, {file.currentOwner.city}
            </div>
          </div>

          {/* Column 3: Nominee */}
          <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Next of Kin / Nominee
            </span>
            <div className="font-bold text-slate-800">{file.currentOwner.nomineeName || 'N/A'}</div>
            <div className="text-slate-600">
              Relation: <strong>{file.currentOwner.nomineeRelation}</strong>
            </div>
            {file.currentOwner.nomineeCnic && (
              <div className="text-slate-600 font-mono text-[11px]">
                CNIC: {file.currentOwner.nomineeCnic}
              </div>
            )}
          </div>
        </div>

        {file.notes && (
          <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600 bg-amber-50/50 p-3 rounded-lg border border-amber-100">
            <strong>Notes / Plot Remarks:</strong> {file.notes}
          </div>
        )}
      </div>

      {/* Complete File Transfer & Ownership History */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-indigo-600" />
            <span>Complete File Transfer &amp; Ownership History</span>
          </h3>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">
            {file.transferHistory?.length || 0} {(file.transferHistory?.length || 0) === 1 ? 'Transfer' : 'Transfers'} Recorded
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
              Current Registered Owner
            </span>
            <div className="font-bold text-slate-900 mt-0.5">{file.currentOwner.fullName}</div>
            <div className="text-[11px] font-mono text-slate-600">
              {file.currentOwner.cnic || 'N/A'} • {file.currentOwner.phone || 'N/A'}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-indigo-50/50 border border-indigo-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
              Last Transfer Date
            </span>
            <div className="font-mono font-bold text-slate-900 mt-0.5">
              {file.transferHistory?.[0]?.transferDate || 'No transfers yet'}
            </div>
            <div className="text-[11px] text-slate-600">
              {file.transferHistory?.[0]?.transferNo
                ? `Latest Ref: ${file.transferHistory[0].transferNo}`
                : 'Original Allotment'}
            </div>
          </div>
        </div>

        {file.transferHistory && file.transferHistory.length > 0 ? (
          <div className="space-y-3">
            {file.transferHistory.map((tr, idx) => {
              const stepNumber = file.transferHistory.length - idx;
              return (
                <div
                  key={tr.id}
                  className="p-4 rounded-xl bg-slate-50/70 border border-indigo-200/80 text-xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-indigo-600 text-white font-black text-[10px]">
                        Transfer #{stepNumber}
                      </span>
                      <span className="font-bold text-indigo-950 font-mono">{tr.transferNo}</span>
                      <span className="text-slate-400">•</span>
                      <span className="font-mono text-slate-600">Date: {tr.transferDate}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        Fee: {formatPKR(tr.transferFee)}
                      </span>
                      <span className="font-mono text-slate-600">
                        Challan / Ref: <strong>{tr.affidavitNo}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-amber-50/60 border border-amber-200/80 space-y-1">
                      <div className="text-[10px] font-black uppercase tracking-wider text-amber-800">
                        From — Seller (Transferor)
                      </div>
                      <div className="font-bold text-slate-900">{tr.previousOwner.fullName}</div>
                      {tr.previousOwner.fatherOrHusbandName && (
                        <div className="text-slate-600">S/O, W/O: {tr.previousOwner.fatherOrHusbandName}</div>
                      )}
                      <div className="font-mono text-slate-700">
                        CNIC: {tr.previousOwner.cnic || 'N/A'} • {tr.previousOwner.phone || 'N/A'}
                      </div>
                      {tr.previousOwner.address && (
                        <div className="text-[11px] text-slate-500">{tr.previousOwner.address}</div>
                      )}
                    </div>

                    <div className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-200/80 space-y-1">
                      <div className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
                        To — Buyer (Transferee)
                      </div>
                      <div className="font-bold text-slate-900">{tr.newOwner.fullName}</div>
                      {tr.newOwner.fatherOrHusbandName && (
                        <div className="text-slate-600">S/O, W/O: {tr.newOwner.fatherOrHusbandName}</div>
                      )}
                      <div className="font-mono text-slate-700">
                        CNIC: {tr.newOwner.cnic || 'N/A'} • {tr.newOwner.phone || 'N/A'}
                      </div>
                      {tr.newOwner.address && (
                        <div className="text-[11px] text-slate-500">{tr.newOwner.address}</div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1">
                    <span>
                      Transfer Officer: <strong className="text-slate-700">{tr.transferOfficer}</strong>
                    </span>
                    {tr.remarks && <span className="text-slate-600">{tr.remarks}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-xs text-slate-400 py-4 text-center bg-slate-50 rounded-lg border border-slate-100">
            No transfer mutations recorded yet for this file. Original allottee remains current owner.
          </div>
        )}
      </div>

      {/* Archived Scanned Signed Documents & Challans */}
      <FileArchivedDocumentsSection
        fileNo={file.fileNo}
        fileDocuments={file.scannedDocuments}
        transferApplications={transferApplications}
        onViewTransferApp={onViewTransferApp}
      />
    </div>
  );
};
