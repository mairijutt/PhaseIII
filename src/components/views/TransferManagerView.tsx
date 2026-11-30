import React, { useState, useRef, useEffect } from 'react';
import {
  FileCheck2,
  Printer,
  Upload,
  Search,
  CheckCircle2,
  Clock,
  FileText,
  Trash2,
  Eye,
  ArrowLeft,
  Save,
  ShieldCheck,
  FolderOpen,
  X,
  Plus,
  Award,
  ArrowLeftRight
} from 'lucide-react';
import {
  TransferApplication,
  ScannedDocument,
  PLOT_SIZE_CONFIG,
  UserSession,
  InstallmentFile,
  CashFile,
  FileTransferRecord
} from '../../types';
import { formatPKR } from '../../services/storageService';

interface TransferManagerViewProps {
  currentUser: UserSession;
  transferApplications: TransferApplication[];
  installmentFiles?: InstallmentFile[];
  cashFiles?: CashFile[];
  initialSelectedAppId?: string | null;
  initialStatusFilter?: 'PENDING' | 'COMPLETED' | 'ALL';
  onSelectAppId?: (appId: string | null) => void;
  onPrintApplication: (app: TransferApplication) => void;
  onFinalizeTransfer: (
    applicationId: string,
    scannedDocuments: ScannedDocument[],
    managerNotes?: string
  ) => void;
  onUpdateScannedDocuments: (
    applicationId: string,
    scannedDocuments: ScannedDocument[]
  ) => void;
  onBackToSchedule?: () => void;
  backLabel?: string;
  onCreateFileCertificate?: (app: TransferApplication) => void;
}

export const TransferManagerView: React.FC<TransferManagerViewProps> = ({
  currentUser,
  transferApplications,
  installmentFiles = [],
  cashFiles = [],
  initialSelectedAppId,
  initialStatusFilter = 'PENDING',
  onSelectAppId,
  onPrintApplication,
  onFinalizeTransfer,
  onBackToSchedule,
  backLabel,
  onCreateFileCertificate,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'PENDING' | 'COMPLETED' | 'ALL'>(initialStatusFilter);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(initialSelectedAppId || null);
  const [draftDocs, setDraftDocs] = useState<ScannedDocument[]>(() => {
    if (!initialSelectedAppId) return [];
    const found = transferApplications.find((a) => a.id === initialSelectedAppId);
    return found?.scannedDocuments ? [...found.scannedDocuments] : [];
  });
  const [managerNotes, setManagerNotes] = useState('');
  const [previewDoc, setPreviewDoc] = useState<{ name: string; mimeType: string; dataUrl: string } | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setStatusFilter(initialStatusFilter);
  }, [initialStatusFilter]);

  useEffect(() => {
    if (initialSelectedAppId) {
      const found = transferApplications.find((a) => a.id === initialSelectedAppId);
      setSelectedAppId(initialSelectedAppId);
      setDraftDocs(found?.scannedDocuments ? [...found.scannedDocuments] : []);
      setManagerNotes('');
      setSuccessBanner(null);
    } else {
      setSelectedAppId(null);
    }
  }, [initialSelectedAppId]);

  const selectedApp = transferApplications.find((a) => a.id === selectedAppId) || null;
  const isTransferManager = currentUser.role === 'transfer_manager';

  const openDeedForm = (app: TransferApplication) => {
    setSelectedAppId(app.id);
    onSelectAppId?.(app.id);
    setDraftDocs(app.scannedDocuments ? [...app.scannedDocuments] : []);
    setManagerNotes('');
    setSuccessBanner(null);
  };

  const pendingDeeds = transferApplications.filter((a) => a.status !== 'Completed');
  const completedDeeds = transferApplications.filter((a) => a.status === 'Completed');

  const filteredApps = transferApplications.filter((app) => {
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'PENDING' && app.status !== 'Completed') ||
      (statusFilter === 'COMPLETED' && app.status === 'Completed');

    const term = searchTerm.toLowerCase().trim();
    const fileNo = (app.installmentFileNo || app.cashFileNo || '').toLowerCase();
    const matchesSearch =
      !term ||
      app.applicationNo.toLowerCase().includes(term) ||
      fileNo.includes(term) ||
      app.sellerName.toLowerCase().includes(term) ||
      app.sellerCnic.toLowerCase().includes(term) ||
      app.buyerName.toLowerCase().includes(term) ||
      app.buyerCnic.toLowerCase().includes(term) ||
      app.transferOfficerName.toLowerCase().includes(term);

    return matchesStatus && matchesSearch;
  });

  const handleFilesSelected = (filesList: FileList | null) => {
    if (selectedApp?.status === 'Completed') return;
    if (!filesList || filesList.length === 0) return;

    const validFiles: File[] = [];
    for (let i = 0; i < filesList.length; i++) {
      const f = filesList[i];
      if (f.size > 8 * 1024 * 1024) {
        alert(`"${f.name}" exceeds the 8MB per-file size limit.`);
        continue;
      }
      validFiles.push(f);
    }

    if (validFiles.length === 0) return;

    Promise.all(
      validFiles.map(
        (file) =>
          new Promise<ScannedDocument | null>((resolve) => {
            const reader = new FileReader();
            reader.onload = (ev) => {
              const dataUrl = ev.target?.result as string;
              if (!dataUrl) {
                resolve(null);
                return;
              }
              resolve({
                id: `scan-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                name: file.name,
                label: file.name.replace(/\.[^/.]+$/, ''),
                mimeType: file.type || 'application/octet-stream',
                sizeBytes: file.size,
                dataUrl,
                uploadedAt: new Date().toISOString(),
                uploadedBy: currentUser.name,
              });
            };
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
          })
      )
    ).then((results) => {
      const added = results.filter((d): d is ScannedDocument => Boolean(d));
      if (added.length > 0) {
        setDraftDocs((prev) => [...prev, ...added]);
      }
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpdateLabel = (docId: string, newLabel: string) => {
    if (selectedApp?.status === 'Completed') return;
    setDraftDocs((prev) => prev.map((d) => (d.id === docId ? { ...d, label: newLabel } : d)));
  };

  const handleRemoveDoc = (docId: string) => {
    if (selectedApp?.status === 'Completed') return;
    setDraftDocs((prev) => prev.filter((d) => d.id !== docId));
  };

  const handleCompleteTransfer = () => {
    if (!selectedApp) return;
    if (draftDocs.length === 0) {
      alert(
        'Please scan and upload at least one signed transfer document (with ink thumb impressions and signatures) before completing the transfer.'
      );
      return;
    }

    onFinalizeTransfer(selectedApp.id, draftDocs, managerNotes);
    setSuccessBanner(
      `Transfer Successfully Done! Deed ${selectedApp.applicationNo} (${
        selectedApp.installmentFileNo || selectedApp.cashFileNo || 'Plot File'
      }) has been finalized with ${draftDocs.length} scanned document(s).`
    );
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Document Preview Modal
  const renderPreviewModal = () => {
    if (!previewDoc) return null;
    const isPdf = previewDoc.mimeType === 'application/pdf' || previewDoc.name.toLowerCase().endsWith('.pdf');

    return (
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
          <div className="px-5 py-3.5 bg-[#293241] text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="w-4 h-4 text-[#98c1d9] shrink-0" />
              <span className="font-bold text-xs truncate">{previewDoc.name}</span>
            </div>
            <button
              type="button"
              onClick={() => setPreviewDoc(null)}
              className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-auto bg-slate-100 p-4 flex items-center justify-center">
            {isPdf ? (
              <iframe
                src={previewDoc.dataUrl}
                title={previewDoc.name}
                className="w-full h-[72vh] rounded-lg border border-slate-300 bg-white"
              />
            ) : (
              <img
                src={previewDoc.dataUrl}
                alt={previewDoc.name}
                className="max-w-full max-h-[75vh] rounded-lg shadow-md object-contain bg-white"
              />
            )}
          </div>
        </div>
      </div>
    );
  };

  // ======================================================
  // DETAIL VIEW: OPEN SAVED TRANSFER DEED FORM
  // ======================================================
  if (selectedApp) {
    const isCompleted = selectedApp.status === 'Completed';
    const canManagePendingDeed = isTransferManager && !isCompleted;
    const isInstallment = selectedApp.fileCategoryType === 'Installment';
    const sizeInfo = selectedApp.installmentPlotSize
      ? PLOT_SIZE_CONFIG[selectedApp.installmentPlotSize]
      : null;

    const selectedFileNo = (
      selectedApp.fileCategoryType === 'Installment'
        ? selectedApp.installmentFileNo
        : selectedApp.cashFileNo
    )?.trim() || '';

    const matchedInstallmentFile =
      selectedApp.fileCategoryType === 'Installment'
        ? installmentFiles.find(
            (f) =>
              (selectedApp.matchedFileId && f.id === selectedApp.matchedFileId) ||
              (selectedFileNo && f.fileNo.trim().toLowerCase() === selectedFileNo.toLowerCase())
          )
        : undefined;

    const matchedCashFile =
      selectedApp.fileCategoryType === 'Cash'
        ? cashFiles.find(
            (f) =>
              (selectedApp.matchedFileId && f.id === selectedApp.matchedFileId) ||
              (selectedFileNo && f.fileNo.trim().toLowerCase() === selectedFileNo.toLowerCase())
          )
        : undefined;

    const matchedFile = matchedInstallmentFile || matchedCashFile;

    const baseHistory: FileTransferRecord[] = matchedFile?.transferHistory
      ? [...matchedFile.transferHistory]
      : [];

    if (selectedFileNo) {
      const normalizedTarget = selectedFileNo.toLowerCase();
      transferApplications.forEach((app) => {
        if (app.status !== 'Completed') return;
        const appFileNo = (
          app.fileCategoryType === 'Installment' ? app.installmentFileNo : app.cashFileNo
        )?.trim().toLowerCase();
        if (appFileNo !== normalizedTarget) return;

        const alreadyExists = baseHistory.some(
          (tr) =>
            tr.id === `trn-${app.id}` ||
            tr.id === `tr-${app.id}` ||
            tr.transferNo === app.applicationNo ||
            Boolean(tr.remarks && tr.remarks.includes(app.applicationNo))
        );
        if (!alreadyExists) {
          baseHistory.push({
            id: `trn-${app.id}`,
            transferDate: app.managerFinalizedAt
              ? app.managerFinalizedAt.split('T')[0]
              : app.applicationDate,
            transferNo: app.applicationNo,
            previousOwner: {
              fullName: app.sellerName,
              fatherOrHusbandName: app.sellerFatherOrHusband || '',
              cnic: app.sellerCnic,
              phone: app.sellerPhone,
              address: app.sellerAddress,
              city: 'Multan',
              nomineeName: '',
              nomineeRelation: '',
            },
            newOwner: {
              fullName: app.buyerName,
              fatherOrHusbandName: app.buyerFatherOrHusband || '',
              cnic: app.buyerCnic,
              phone: app.buyerPhone,
              address: app.buyerAddress,
              city: 'Multan',
              nomineeName: app.buyerNomineeName || '',
              nomineeRelation: app.buyerNomineeRelation || '',
              nomineeCnic: app.buyerNomineeCnic,
            },
            transferFee: app.transferFeeAmount,
            affidavitNo: app.transferFeeVoucherNo,
            status: 'Completed',
            transferOfficer: app.transferOfficerName,
            remarks: app.remarks || `Deed finalized (${app.counterName})`,
          });
        }
      });
    }

    const completeTransferHistory = [...baseHistory].sort((a, b) =>
      b.transferDate.localeCompare(a.transferDate)
    );

    const latestHistoryRecord = completeTransferHistory[0];
    const currentOwnerName =
      matchedFile?.currentOwner?.fullName ||
      latestHistoryRecord?.newOwner?.fullName ||
      (isCompleted ? selectedApp.buyerName : selectedApp.sellerName);
    const currentOwnerCnic =
      matchedFile?.currentOwner?.cnic ||
      latestHistoryRecord?.newOwner?.cnic ||
      (isCompleted ? selectedApp.buyerCnic : selectedApp.sellerCnic);
    const currentOwnerPhone =
      matchedFile?.currentOwner?.phone ||
      latestHistoryRecord?.newOwner?.phone ||
      (isCompleted ? selectedApp.buyerPhone : selectedApp.sellerPhone);
    const lastTransferDate =
      latestHistoryRecord?.transferDate ||
      (isCompleted
        ? selectedApp.managerFinalizedAt
          ? selectedApp.managerFinalizedAt.split('T')[0]
          : selectedApp.applicationDate
        : 'Pending Completion');

    return (
      <div className="space-y-6 pb-12 max-w-5xl mx-auto">
        {renderPreviewModal()}

        {/* Top Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedAppId(null);
                onSelectAppId?.(null);
                setSuccessBanner(null);
                if (onBackToSchedule) {
                  onBackToSchedule();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{backLabel || (onBackToSchedule ? 'Back to Schedule' : 'Back to Saved Deeds')}</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-black text-sm text-[#293241]">
                  {selectedApp.applicationNo}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    isCompleted
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}
                >
                  {isCompleted ? 'Transfer Completed' : 'Awaiting Print & Signed Scans'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Saved by {selectedApp.transferOfficerName} ({selectedApp.counterName}) on{' '}
                {selectedApp.applicationDate}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {canManagePendingDeed && (
              <button
                type="button"
                onClick={() => onPrintApplication(selectedApp)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#293241] hover:bg-[#3d5a80] text-white text-xs font-black shadow-md transition"
              >
                <Printer className="w-4 h-4 text-[#ee6c4d]" />
                <span>Print Form for Ink Thumbs &amp; Signatures</span>
              </button>
            )}
            {isCompleted && onCreateFileCertificate && (
              <button
                type="button"
                onClick={() => onCreateFileCertificate(selectedApp)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#ee6c4d] hover:bg-[#e05837] text-white text-xs font-black shadow-md transition"
              >
                <Award className="w-4 h-4 text-white" />
                <span>View File</span>
              </button>
            )}
          </div>
        </div>

        {/* Transfer Completed Banner */}
        {(successBanner || isCompleted) && (
          <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 flex items-start gap-3 shadow-xs">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <div className="font-black text-emerald-950 text-sm">
                {successBanner || 'Transfer Successfully Done & Archived'}
              </div>
              <p className="text-emerald-800 mt-0.5">
                {selectedApp.managerFinalizedBy
                  ? `Finalized by ${selectedApp.managerFinalizedBy} • `
                  : ''}
                {draftDocs.length} scanned document(s) archived against this file. Ownership updated in society records.
              </p>
            </div>
          </div>
        )}

        {/* Saved Deed Summary (Read-Only particulars entered by Officer) */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-black text-[#293241] uppercase tracking-wider">
              1. File &amp; Fee Challan Particulars (Locked by Officer)
            </h3>
            <span className="font-mono text-xs font-bold text-[#3d5a80] bg-[#e0fbfc] px-2.5 py-1 rounded-lg border border-[#98c1d9]">
              File: {selectedApp.installmentFileNo || selectedApp.cashFileNo || 'N/A'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">File Category</span>
              <span className="font-bold text-[#293241]">{selectedApp.fileCategoryType} File</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                {isInstallment ? 'Sub-Category Quota' : 'Road Site'}
              </span>
              <span className="font-bold text-[#293241]">
                {isInstallment ? selectedApp.installmentCategory : selectedApp.cashSite}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                {isInstallment ? 'Plot Size' : 'Mozajat'}
              </span>
              <span className="font-bold text-[#293241]">
                {isInstallment
                  ? `${selectedApp.installmentPlotSize} (${sizeInfo?.title || ''})`
                  : selectedApp.cashMozajat}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#e0fbfc]/50 border border-[#98c1d9]">
              <span className="text-[10px] font-bold uppercase text-[#3d5a80] block">
                Fee &amp; Challan #
              </span>
              <span className="font-black text-[#293241] block">
                {formatPKR(selectedApp.transferFeeAmount)}
              </span>
              <span className="font-mono text-[10px] text-[#3d5a80]">
                {selectedApp.transferFeeVoucherNo}
              </span>
            </div>
          </div>

          {selectedApp.transferFeeChallanUrl && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#3d5a80]" />
                <span className="font-bold text-[#293241]">
                  Paid Bank Challan Copy: {selectedApp.transferFeeChallanName || 'Challan_Attachment'}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setPreviewDoc({
                    name: selectedApp.transferFeeChallanName || 'Paid_Challan',
                    mimeType: selectedApp.transferFeeChallanUrl!.startsWith('data:application/pdf')
                      ? 'application/pdf'
                      : 'image/jpeg',
                    dataUrl: selectedApp.transferFeeChallanUrl!,
                  })
                }
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#3d5a80] text-white text-[11px] font-bold hover:bg-[#293241]"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>View Challan</span>
              </button>
            </div>
          )}

          {/* Seller & Buyer Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {/* Seller */}
            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 flex gap-3.5 items-start">
              <div className="w-20 h-24 rounded-lg bg-white border border-amber-300 overflow-hidden shrink-0 flex items-center justify-center text-[10px] text-slate-400">
                {selectedApp.sellerPhotoUrl ? (
                  <img
                    src={selectedApp.sellerPhotoUrl}
                    alt="Seller"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  'No Photo'
                )}
              </div>
              <div className="text-xs space-y-1 min-w-0">
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-black uppercase">
                  Seller (Transferor)
                </span>
                <div className="font-black text-sm text-[#293241] truncate">{selectedApp.sellerName}</div>
                <div className="text-slate-600">S/O, W/O: {selectedApp.sellerFatherOrHusband || '—'}</div>
                <div className="font-mono font-bold text-slate-800">{selectedApp.sellerCnic}</div>
                <div className="font-mono text-slate-600">{selectedApp.sellerPhone}</div>
                <div className="text-[11px] text-slate-500">{selectedApp.sellerAddress}</div>
              </div>
            </div>

            {/* Buyer */}
            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 flex gap-3.5 items-start">
              <div className="w-20 h-24 rounded-lg bg-white border border-emerald-300 overflow-hidden shrink-0 flex items-center justify-center text-[10px] text-slate-400">
                {selectedApp.buyerPhotoUrl ? (
                  <img
                    src={selectedApp.buyerPhotoUrl}
                    alt="Buyer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  'No Photo'
                )}
              </div>
              <div className="text-xs space-y-1 min-w-0">
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[10px] font-black uppercase">
                  Buyer (New Allottee)
                </span>
                <div className="font-black text-sm text-[#293241] truncate">{selectedApp.buyerName}</div>
                <div className="text-slate-600">S/O, W/O: {selectedApp.buyerFatherOrHusband || '—'}</div>
                <div className="font-mono font-bold text-slate-800">{selectedApp.buyerCnic}</div>
                <div className="font-mono text-slate-600">{selectedApp.buyerPhone}</div>
                <div className="text-[11px] text-slate-500">{selectedApp.buyerAddress}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Step 2 for Transfer Manager: Print -> Physical Ink Thumbs/Signs -> Upload Multiple Scanned Documents */}
        <div className="bg-white rounded-2xl border-2 border-[#3d5a80]/40 shadow-sm p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-black text-[#293241] uppercase tracking-wider flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-[#ee6c4d]" />
                <span>
                  {isCompleted || !canManagePendingDeed
                    ? '2. Archived Scanned Signed Documents'
                    : '2. Upload Scanned Signed Documents (Multiple Files Supported)'}
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isCompleted
                  ? 'Transfer completed — scanned signed documents are locked and archived against this file.'
                  : !canManagePendingDeed
                  ? 'Awaiting Transfer Manager print, ink thumb attestation, and scanned document upload.'
                  : 'Print the form above, take Seller & Buyer physical ink thumb impressions and signatures, scan all pages & supporting documents, and upload them against this file.'}
              </p>
            </div>
            {canManagePendingDeed && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3d5a80] hover:bg-[#293241] text-white text-xs font-bold shrink-0 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add Scanned Documents</span>
              </button>
            )}
          </div>

          {canManagePendingDeed && (
            <>
              {/* Drag & Drop Multi-Document Uploader */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFilesSelected(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition ${
                  isDragging
                    ? 'border-[#ee6c4d] bg-[#ee6c4d]/5'
                    : 'border-[#98c1d9] bg-slate-50/70 hover:bg-[#e0fbfc]/20 hover:border-[#3d5a80]'
                }`}
              >
                <Upload className="w-8 h-8 text-[#3d5a80] mx-auto mb-2" />
                <div className="text-xs font-black text-[#293241]">
                  Click to browse or drag &amp; drop multiple scanned documents
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Supports multiple PDF, JPG, JPEG, PNG, WEBP scans (Signed Transfer Deed, Ink Thumb Pages, CNICs, Stamp Papers — Max 8MB per file)
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="application/pdf,image/jpeg,image/jpg,image/png,image/webp"
                onChange={(e) => handleFilesSelected(e.target.files)}
                className="hidden"
              />
            </>
          )}

          {/* Uploaded Scanned Documents List */}
          {draftDocs.length > 0 ? (
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-[#293241]">
                Attached Scanned Documents Against File {selectedApp.installmentFileNo || selectedApp.cashFileNo || selectedApp.applicationNo} ({draftDocs.length})
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {draftDocs.map((doc) => {
                  const isPdf =
                    doc.mimeType === 'application/pdf' || doc.name.toLowerCase().endsWith('.pdf');
                  return (
                    <div
                      key={doc.id}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3"
                    >
                      <div className="w-12 h-14 rounded-lg bg-white border border-slate-300 overflow-hidden shrink-0 flex items-center justify-center">
                        {isPdf ? (
                          <FileText className="w-6 h-6 text-[#ee6c4d]" />
                        ) : (
                          <img
                            src={doc.dataUrl}
                            alt={doc.label}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <input
                          type="text"
                          disabled={!canManagePendingDeed}
                          value={doc.label}
                          onChange={(e) => handleUpdateLabel(doc.id, e.target.value)}
                          placeholder="Document title (e.g. Signed Deed)"
                          className="w-full px-2 py-1 text-xs font-bold text-[#293241] bg-white border border-slate-300 rounded disabled:bg-slate-100 disabled:text-slate-700 disabled:cursor-not-allowed"
                        />
                        <div className="text-[10px] text-slate-500 truncate font-mono">
                          {doc.name} • {formatFileSize(doc.sizeBytes)}
                        </div>
                      </div>

                      <div className="flex flex-col gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewDoc({
                              name: doc.label || doc.name,
                              mimeType: doc.mimeType,
                              dataUrl: doc.dataUrl,
                            })
                          }
                          className="p-1.5 rounded-lg bg-[#e0fbfc] text-[#3d5a80] hover:bg-[#98c1d9]/40 transition"
                          title="Preview Document"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {canManagePendingDeed && (
                          <button
                            type="button"
                            onClick={() => handleRemoveDoc(doc.id)}
                            className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition"
                            title="Remove Document"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-medium text-center">
              {canManagePendingDeed
                ? 'No scanned documents uploaded yet. Upload the scanned signed form with ink thumb impressions to complete this transfer.'
                : 'No scanned signed documents attached yet.'}
            </div>
          )}

          {matchedFile?.scannedDocuments && matchedFile.scannedDocuments.length > 0 && (
            <div className="pt-3 border-t border-slate-200 space-y-2.5">
              <div className="text-xs font-bold text-[#3d5a80]">
                Original File Registration Scanned Documents ({matchedFile.scannedDocuments.length})
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {matchedFile.scannedDocuments.map((doc) => {
                  const isPdf =
                    doc.mimeType === 'application/pdf' || doc.name.toLowerCase().endsWith('.pdf');
                  return (
                    <div
                      key={doc.id}
                      className="p-3 rounded-xl border border-[#98c1d9]/70 bg-[#e0fbfc]/20 flex items-center gap-3"
                    >
                      <div className="w-12 h-14 rounded-lg bg-white border border-slate-300 overflow-hidden shrink-0 flex items-center justify-center">
                        {isPdf ? (
                          <FileText className="w-6 h-6 text-[#ee6c4d]" />
                        ) : (
                          <img
                            src={doc.dataUrl}
                            alt={doc.label}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>

                      <div className="flex-1 min-w-0 space-y-0.5">
                        <div className="text-xs font-bold text-[#293241] truncate">
                          {doc.label || doc.name}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate font-mono">
                          {doc.name} • {formatFileSize(doc.sizeBytes)}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setPreviewDoc({
                            name: doc.label || doc.name,
                            mimeType: doc.mimeType,
                            dataUrl: doc.dataUrl,
                          })
                        }
                        className="p-1.5 rounded-lg bg-[#e0fbfc] text-[#3d5a80] hover:bg-[#98c1d9]/40 transition shrink-0"
                        title="Preview Document"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {canManagePendingDeed && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Transfer Manager Final Verification Notes (Optional)
                </label>
                <input
                  type="text"
                  value={managerNotes}
                  onChange={(e) => setManagerNotes(e.target.value)}
                  placeholder="e.g. Printed deed signed & ink thumb impressions verified; all scanned pages archived."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>
                    Saving marks this file transfer as successfully done and updates society ownership records.
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCompleteTransfer}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#ee6c4d] hover:bg-[#e05837] text-white text-xs font-black shadow-md shadow-[#ee6c4d]/30 transition"
                >
                  <Save className="w-4 h-4" />
                  <span>Save &amp; Complete Transfer</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* 3. Complete File Transfer & Ownership History */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-black text-[#293241] uppercase tracking-wider flex items-center gap-2">
                <ArrowLeftRight className="w-4 h-4 text-[#3d5a80]" />
                <span>3. Complete File Transfer &amp; Ownership History</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Respective File Transfer Particulars, Current Owner &amp; Complete Mutation Timeline
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#e0fbfc] text-[#293241] border border-[#98c1d9]">
              {completeTransferHistory.length}{' '}
              {completeTransferHistory.length === 1 ? 'Transfer' : 'Transfers'} Recorded
            </span>
          </div>

          {/* Respective File Summary Strip: File No, Current Owner, Last Transfer Date */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Respective File #
              </span>
              <div className="font-mono font-black text-sm text-[#293241] mt-0.5">
                {selectedFileNo || selectedApp.applicationNo}
              </div>
              <div className="text-[11px] text-[#3d5a80] font-semibold mt-0.5">
                {selectedApp.fileCategoryType}
                {isInstallment
                  ? `${selectedApp.installmentCategory ? ` • ${selectedApp.installmentCategory}` : ''}${selectedApp.installmentPlotSize ? ` (${selectedApp.installmentPlotSize})` : ''}`
                  : `${selectedApp.cashSite ? ` • ${selectedApp.cashSite}` : ''}`}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                Current Registered Owner
              </span>
              <div className="font-black text-sm text-[#293241] mt-0.5 truncate">
                {currentOwnerName}
              </div>
              <div className="text-[11px] font-mono text-slate-600 mt-0.5 truncate">
                {currentOwnerCnic || 'CNIC Pending'}
                {currentOwnerPhone ? ` • ${currentOwnerPhone}` : ''}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#e0fbfc]/40 border border-[#98c1d9]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#3d5a80] block">
                Last Transfer Date
              </span>
              <div className="font-mono font-black text-sm text-[#293241] mt-0.5 tabular-nums">
                {lastTransferDate}
              </div>
              <div className="text-[11px] text-slate-600 mt-0.5">
                {latestHistoryRecord
                  ? `Deed / Ref: ${latestHistoryRecord.transferNo}`
                  : isCompleted
                  ? `Deed: ${selectedApp.applicationNo}`
                  : 'Awaiting Manager Finalization'}
              </div>
            </div>
          </div>

          {!isCompleted && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              Current deed <strong className="font-mono">{selectedApp.applicationNo}</strong> is pending completion and will be added to this file&apos;s permanent transfer history once finalized.
            </div>
          )}

          {completeTransferHistory.length > 0 ? (
            <div className="space-y-3">
              {completeTransferHistory.map((tr, idx) => {
                const stepNumber = completeTransferHistory.length - idx;
                const isCurrentDeed =
                  tr.id === `trn-${selectedApp.id}` ||
                  tr.transferNo === selectedApp.applicationNo ||
                  Boolean(tr.remarks && tr.remarks.includes(selectedApp.applicationNo));
                return (
                  <div
                    key={tr.id}
                    className={`p-4 rounded-xl border text-xs space-y-3 ${
                      isCurrentDeed
                        ? 'bg-[#e0fbfc]/25 border-[#3d5a80]/50'
                        : 'bg-slate-50/70 border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded bg-[#293241] text-white font-black text-[10px]">
                          Transfer #{stepNumber}
                        </span>
                        <span className="font-bold text-[#293241] font-mono">{tr.transferNo}</span>
                        {isCurrentDeed && (
                          <span className="px-2 py-0.5 rounded bg-[#ee6c4d]/15 text-[#ee6c4d] font-bold text-[10px] border border-[#ee6c4d]/30">
                            Current Deed
                          </span>
                        )}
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
                          <div className="text-slate-600">
                            S/O, W/O: {tr.previousOwner.fatherOrHusbandName}
                          </div>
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
                          <div className="text-slate-600">
                            S/O, W/O: {tr.newOwner.fatherOrHusbandName}
                          </div>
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
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 text-center">
              No completed transfer mutations recorded yet for file{' '}
              <strong className="font-mono">{selectedFileNo || selectedApp.applicationNo}</strong>.
            </div>
          )}
        </div>
      </div>
    );
  }

  // ======================================================
  // LIST VIEW: ALL SAVED TRANSFER DEEDS
  // ======================================================
  return (
    <div className="space-y-6">
      {renderPreviewModal()}

      {/* Header */}
      <div className="bg-white rounded-2xl border border-[#98c1d9]/60 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-[#293241] text-[#e0fbfc]">
              Transfer Manager Desk
            </span>
            <span className="text-xs text-[#3d5a80] font-medium">
              • Print, Ink Attestation &amp; Scanned Document Archiving
            </span>
          </div>
          <h2 className="text-xl font-black text-[#293241] tracking-tight mt-1">
            Saved Transfer Deeds
          </h2>
          <p className="text-xs text-[#3d5a80] mt-0.5">
            Open any saved transfer deed, print it to obtain ink thumb impressions &amp; signatures from Buyer &amp; Seller, upload multiple scanned documents against the file, and save to finalize the transfer.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-xs">
          <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-bold">
            Pending: {pendingDeeds.length}
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold">
            Done: {completedDeeds.length}
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setStatusFilter('PENDING')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              statusFilter === 'PENDING'
                ? 'bg-[#ee6c4d] text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Pending Print &amp; Scan ({pendingDeeds.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('COMPLETED')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              statusFilter === 'COMPLETED'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Transfer Done ({completedDeeds.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('ALL')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              statusFilter === 'ALL'
                ? 'bg-[#3d5a80] text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Saved Deeds ({transferApplications.length})
          </button>
        </div>

        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search App #, File #, Seller, Buyer..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#3d5a80]/20"
          />
        </div>
      </div>

      {/* Saved Transfer Deeds Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {filteredApps.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <FileCheck2 className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-700">No saved transfer deeds in this view</h3>
            <p className="text-xs text-slate-400">
              Transfer deeds saved by Transfer Officers will appear here for printing and scanned document completion.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Application #</th>
                  <th className="py-3 px-4">File &amp; Category</th>
                  <th className="py-3 px-4">Seller &rarr; Buyer</th>
                  <th className="py-3 px-4">Fee &amp; Challan #</th>
                  <th className="py-3 px-4">Officer Counter</th>
                  <th className="py-3 px-4">Scanned Docs</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredApps.map((app) => {
                  const isDone = app.status === 'Completed';
                  const docsCount = app.scannedDocuments?.length || 0;

                  return (
                    <tr key={app.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-black text-[#293241]">{app.applicationNo}</div>
                        <div className="text-[10px] text-slate-400">{app.applicationDate}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-mono font-bold text-[#3d5a80]">
                          {app.installmentFileNo || app.cashFileNo || 'Pending File #'}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {app.fileCategoryType}
                          {app.installmentCategory ? ` • ${app.installmentCategory}` : ''}
                          {app.installmentPlotSize ? ` (${app.installmentPlotSize})` : ''}
                          {app.cashSite ? ` • ${app.cashSite}` : ''}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[#293241]">
                          {app.sellerName} <span className="text-[#ee6c4d]">&rarr;</span> {app.buyerName}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500">
                          {app.sellerCnic} / {app.buyerCnic}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[#293241]">{formatPKR(app.transferFeeAmount)}</div>
                        <div className="text-[10px] font-mono text-slate-500">{app.transferFeeVoucherNo}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{app.transferOfficerName}</div>
                        <div className="text-[10px] text-slate-500">{app.counterName}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] font-bold text-slate-700">
                          {docsCount} File{docsCount === 1 ? '' : 's'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {isDone ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            Transfer Done
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            <Clock className="w-3 h-3" />
                            Pending Print &amp; Scan
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openDeedForm(app)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-white text-xs font-bold shadow-xs transition ${
                            isDone
                              ? 'bg-emerald-600 hover:bg-emerald-700'
                              : 'bg-[#3d5a80] hover:bg-[#293241]'
                          }`}
                        >
                          {isDone ? (
                            <>
                              <Eye className="w-3.5 h-3.5 text-white" />
                              <span>View</span>
                            </>
                          ) : (
                            <>
                              <FolderOpen className="w-3.5 h-3.5 text-[#e0fbfc]" />
                              <span>Open Form</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
