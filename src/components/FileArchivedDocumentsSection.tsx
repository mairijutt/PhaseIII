import React, { useState } from 'react';
import {
  FolderOpen,
  FileText,
  Eye,
  X,
  FileCheck2,
  ExternalLink,
} from 'lucide-react';
import { ScannedDocument, TransferApplication } from '../types';

interface FileArchivedDocumentsSectionProps {
  fileNo: string;
  fileDocuments?: ScannedDocument[];
  transferApplications: TransferApplication[];
  onViewTransferApp?: (app: TransferApplication) => void;
}

export const FileArchivedDocumentsSection: React.FC<FileArchivedDocumentsSectionProps> = ({
  fileNo,
  fileDocuments = [],
  transferApplications,
  onViewTransferApp,
}) => {
  const [previewDoc, setPreviewDoc] = useState<{
    name: string;
    mimeType: string;
    dataUrl: string;
  } | null>(null);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Collect applications that have scanned documents or challan attachments (prioritizing completed ones first)
  const appsWithDocs = [...transferApplications]
    .sort((a, b) => (b.managerFinalizedAt || b.applicationDate).localeCompare(a.managerFinalizedAt || a.applicationDate))
    .filter(
      (app) =>
        (app.scannedDocuments && app.scannedDocuments.length > 0) ||
        Boolean(app.transferFeeChallanUrl) ||
        app.status === 'Completed'
    );

  const totalDocsCount =
    fileDocuments.length +
    appsWithDocs.reduce(
      (sum, app) =>
        sum +
        (app.scannedDocuments?.length || 0) +
        (app.transferFeeChallanUrl ? 1 : 0),
      0
    );

  return (
    <>
      {previewDoc && (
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
              {previewDoc.mimeType === 'application/pdf' ||
              previewDoc.name.toLowerCase().endsWith('.pdf') ? (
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
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-[#ee6c4d]" />
              <span>Archived Scanned Signed Documents &amp; Challans</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              All original registration scans, signed transfer deeds, ink thumb pages, and bank challans archived against file{' '}
              <strong className="font-mono text-slate-700">{fileNo}</strong>
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#e0fbfc] text-[#293241] border border-[#98c1d9]">
            {totalDocsCount} {totalDocsCount === 1 ? 'Document' : 'Documents'} Archived
          </span>
        </div>

        {fileDocuments.length === 0 && appsWithDocs.length === 0 ? (
          <div className="text-xs text-slate-400 py-4 text-center bg-slate-50 rounded-lg border border-slate-100">
            No scanned documents uploaded yet for this file.
          </div>
        ) : (
          <div className="space-y-4">
            {fileDocuments.length > 0 && (
              <div className="p-4 rounded-xl border border-[#98c1d9] bg-[#e0fbfc]/20 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#98c1d9]/50">
                  <div className="flex items-center gap-2 text-xs">
                    <FileCheck2 className="w-4 h-4 text-[#3d5a80]" />
                    <span className="font-bold text-[#293241]">
                      Original File Registration Documents
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#e0fbfc] text-[#3d5a80] border border-[#98c1d9]">
                      Uploaded on File Registration
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {fileDocuments.map((doc) => {
                    const isPdf =
                      doc.mimeType === 'application/pdf' ||
                      doc.name.toLowerCase().endsWith('.pdf');
                    return (
                      <div
                        key={doc.id}
                        className="p-3 rounded-xl border border-slate-200 bg-white flex items-center gap-3"
                      >
                        <div className="w-12 h-14 rounded-lg bg-slate-50 border border-slate-300 overflow-hidden shrink-0 flex items-center justify-center">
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
                          {doc.uploadedBy && (
                            <div className="text-[10px] text-slate-400 truncate">
                              Uploaded by {doc.uploadedBy}
                            </div>
                          )}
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
                          className="p-2 rounded-lg bg-[#e0fbfc] text-[#3d5a80] hover:bg-[#98c1d9]/40 transition shrink-0"
                          title="Preview Document"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            {appsWithDocs.map((app) => {
              const scans = app.scannedDocuments || [];
              return (
                <div
                  key={app.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      <FileCheck2 className="w-4 h-4 text-[#3d5a80]" />
                      <span className="font-mono font-black text-[#293241]">
                        {app.applicationNo}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          app.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {app.status === 'Completed' ? 'Transfer Done' : app.status}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {app.sellerName} &rarr; {app.buyerName}
                      </span>
                    </div>

                    {onViewTransferApp && (
                      <button
                        type="button"
                        onClick={() => onViewTransferApp(app)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#3d5a80] hover:bg-[#293241] text-white text-[11px] font-bold transition"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>View Complete Deed</span>
                      </button>
                    )}
                  </div>

                  {app.transferFeeChallanUrl && (
                    <div className="p-2.5 rounded-lg bg-white border border-[#98c1d9]/60 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-[#3d5a80] shrink-0" />
                        <span className="font-bold text-[#293241] truncate">
                          Paid Bank Challan Copy: {app.transferFeeChallanName || app.transferFeeVoucherNo}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewDoc({
                            name: app.transferFeeChallanName || `Challan_${app.transferFeeVoucherNo}`,
                            mimeType: app.transferFeeChallanUrl!.startsWith('data:application/pdf')
                              ? 'application/pdf'
                              : 'image/jpeg',
                            dataUrl: app.transferFeeChallanUrl!,
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#e0fbfc] text-[#3d5a80] text-[11px] font-bold hover:bg-[#98c1d9]/40 shrink-0"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>
                    </div>
                  )}

                  {scans.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {scans.map((doc) => {
                        const isPdf =
                          doc.mimeType === 'application/pdf' ||
                          doc.name.toLowerCase().endsWith('.pdf');
                        return (
                          <div
                            key={doc.id}
                            className="p-3 rounded-xl border border-slate-200 bg-white flex items-center gap-3"
                          >
                            <div className="w-12 h-14 rounded-lg bg-slate-50 border border-slate-300 overflow-hidden shrink-0 flex items-center justify-center">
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
                              {doc.uploadedBy && (
                                <div className="text-[10px] text-slate-400 truncate">
                                  Uploaded by {doc.uploadedBy}
                                </div>
                              )}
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
                              className="p-2 rounded-lg bg-[#e0fbfc] text-[#3d5a80] hover:bg-[#98c1d9]/40 transition shrink-0"
                              title="Preview Document"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-[11px] text-slate-500 italic">
                      No additional scanned documents attached to this deed.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};
