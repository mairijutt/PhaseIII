import React, { useState } from 'react';
import {
  Layers,
  Search,
  Plus,
  Eye,
  Trash2,
  CheckCircle2,
  Award,
} from 'lucide-react';
import {
  InstallmentFile,
  InstallmentCategory,
  PlotSize,
  PLOT_SIZE_CONFIG,
  FileCertificateRecord,
} from '../types';

interface InstallmentFilesListProps {
  files: InstallmentFile[];
  fileCertificates?: FileCertificateRecord[];
  initialCategory?: InstallmentCategory | 'ALL';
  onSelectFile: (file: InstallmentFile) => void;
  onNewFile: () => void;
  onDeleteFile: (fileId: string) => void;
  onOpenCertificate?: (fileNo: string) => void;
}

export const InstallmentFilesList: React.FC<InstallmentFilesListProps> = ({
  files,
  fileCertificates = [],
  initialCategory = 'ALL',
  onSelectFile,
  onNewFile,
  onDeleteFile,
  onOpenCertificate,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<InstallmentCategory | 'ALL'>(initialCategory);
  const [selectedSize, setSelectedSize] = useState<PlotSize | 'ALL'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  React.useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  // Filter logic
  const filteredFiles = files.filter((file) => {
    const term = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !term ||
      file.fileNo.toLowerCase().includes(term) ||
      file.membershipNo?.toLowerCase().includes(term) ||
      file.currentOwner.fullName.toLowerCase().includes(term) ||
      file.currentOwner.cnic.toLowerCase().includes(term) ||
      file.currentOwner.phone.toLowerCase().includes(term);

    const matchesCategory = selectedCategory === 'ALL' || file.category === selectedCategory;
    const matchesSize = selectedSize === 'ALL' || file.size === selectedSize;
    const matchesStatus = selectedStatus === 'ALL' || file.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesSize && matchesStatus;
  });

  return (
    <div className="space-y-5">
      {/* Header and Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">Installment Category Files</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              {filteredFiles.length} of {files.length} Files
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Quota Sub-Categories: <strong>Wapda, Mapco, Govt, General Public</strong> | Sizes:{' '}
            <strong>A20 (1 Kanal), B10 (10 Marla), C7 (7 Marla), D5 (5 Marla)</strong>
          </p>
        </div>

        <button
          onClick={onNewFile}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Add Installment Category File
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        {/* Search input & status select */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by File No, Member Name, CNIC (e.g. 36302-...), or Phone..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-medium text-slate-700 focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Complete">Complete</option>
              <option value="Transferred">Transferred</option>
              <option value="Blocked">Blocked</option>
            </select>
          </div>
        </div>

        {/* Categories Pills (Wapda, Mapco, Govt, General Public) */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
            Quota:
          </span>
          {(['ALL', 'Wapda', 'Mapco', 'Govt', 'General Public'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                selectedCategory === cat
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat === 'ALL' ? 'All Quotas' : cat}
            </button>
          ))}
        </div>

        {/* Plot Sizes Pills (A20, B10, C7, D5) */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
            Plot Size:
          </span>
          {(['ALL', 'A20', 'B10', 'C7', 'D5'] as const).map((sizeKey) => (
            <button
              key={sizeKey}
              onClick={() => setSelectedSize(sizeKey)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                selectedSize === sizeKey
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {sizeKey === 'ALL' ? 'All Sizes' : `${sizeKey} (${PLOT_SIZE_CONFIG[sizeKey].title})`}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Summary Strip */}
      <div className="flex flex-wrap items-center justify-between text-xs px-2 text-slate-600">
        <div>
          Showing <strong>{filteredFiles.length}</strong> registered files in Installment category
        </div>
      </div>

      {/* Files Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {filteredFiles.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Layers className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-700">No files found in Installment category</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              No files matched your search or category filters. Try resetting the filters or add a new file.
            </p>
            <button
              onClick={onNewFile}
              className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold shadow-sm hover:bg-emerald-500"
            >
              <Plus className="w-4 h-4" />
              Add First File
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">File / Reg No</th>
                  <th className="py-3 px-4">Quota</th>
                  <th className="py-3 px-4">Plot Size</th>
                  <th className="py-3 px-4">Current Owner / CNIC</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFiles.map((file) => {
                  const sizeInfo = PLOT_SIZE_CONFIG[file.size];
                  const matchingCert = fileCertificates.find(
                    (c) => c.fileNo.trim().toLowerCase() === file.fileNo.trim().toLowerCase()
                  );
                  const transferCount = file.transferHistory?.length || 0;

                  return (
                    <tr key={file.id} className="hover:bg-slate-50/80 transition">
                      {/* File No */}
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => onSelectFile(file)}
                          className="font-mono font-bold text-emerald-700 hover:underline text-left"
                        >
                          {file.fileNo}
                        </button>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {file.membershipNo || 'No MS No'}
                        </div>
                      </td>

                      {/* Quota */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            file.category === 'Wapda'
                              ? 'bg-blue-100 text-blue-800'
                              : file.category === 'Mapco'
                              ? 'bg-amber-100 text-amber-800'
                              : file.category === 'Govt'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {file.category}
                        </span>
                      </td>

                      {/* Size */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">{file.size}</div>
                        <div className="text-[10px] text-slate-400">{sizeInfo?.title}</div>
                      </td>

                      {/* Allottee */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{file.currentOwner.fullName}</div>
                        <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                          <span>{file.currentOwner.cnic}</span>
                          <span>•</span>
                          <span>{file.currentOwner.phone}</span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              file.status === 'Complete'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : file.status === 'Transferred'
                                ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                                : file.status === 'Blocked'
                                ? 'bg-red-100 text-red-800 border border-red-200'
                                : 'bg-sky-100 text-sky-800 border border-sky-200'
                            }`}
                          >
                            {file.status === 'Complete' && <CheckCircle2 className="w-3 h-3" />}
                            {file.status}
                          </span>
                          {transferCount > 0 && (
                            <span className="text-[10px] font-semibold text-indigo-700">
                              {transferCount} {transferCount === 1 ? 'Transfer' : 'Transfers'}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Action buttons */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onSelectFile(file)}
                            title="View File Details & Complete Transfer History"
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {onOpenCertificate && (
                            <button
                              type="button"
                              onClick={() => onOpenCertificate(file.fileNo)}
                              title={
                                matchingCert
                                  ? `Open Certificate ${matchingCert.certificateNo}`
                                  : `View Certificate for ${file.fileNo}`
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#ee6c4d] hover:bg-[#e05837] text-white font-bold text-[11px] shadow-2xs transition whitespace-nowrap"
                            >
                              <Award className="w-3.5 h-3.5" />
                              <span>Certificate</span>
                            </button>
                          )}
                          <button
                            onClick={() => {
                              if (confirm(`Are you sure you want to delete file ${file.fileNo}?`)) {
                                onDeleteFile(file.id);
                              }
                            }}
                            title="Delete File"
                            className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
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
