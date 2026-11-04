import React, { useState } from 'react';
import { 
  Banknote, 
  Search, 
  MapPin, 
  Plus, 
  Eye, 
  CheckCircle2, 
  ArrowLeftRight, 
  Trash2, 
  FileText,
  DollarSign,
  Building
} from 'lucide-react';
import { CashFile, CashFileSite } from '../types';
import { formatPKR } from '../services/storageService';

interface CashFilesListProps {
  files: CashFile[];
  initialSite?: string;
  onSelectFile: (file: CashFile) => void;
  onNewFile: () => void;
  onRecordCashPayment: (file: CashFile) => void;
  onTransferFile: (file: CashFile) => void;
  onDeleteFile: (fileId: string) => void;
}

export const CashFilesList: React.FC<CashFilesListProps> = ({
  files,
  initialSite = 'ALL',
  onSelectFile,
  onNewFile,
  onRecordCashPayment,
  onTransferFile,
  onDeleteFile,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSite, setSelectedSite] = useState<string>(initialSite);
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  React.useEffect(() => {
    if (initialSite) {
      setSelectedSite(initialSite);
    }
  }, [initialSite]);

  const filteredFiles = files.filter((file) => {
    const term = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !term ||
      file.fileNo.toLowerCase().includes(term) ||
      file.mozajat.toLowerCase().includes(term) ||
      (file.khasraNo && file.khasraNo.toLowerCase().includes(term)) ||
      file.currentOwner.fullName.toLowerCase().includes(term) ||
      file.currentOwner.cnic.toLowerCase().includes(term);

    const matchesSite =
      selectedSite === 'ALL' ||
      (selectedSite === 'Khanewal Road' && file.site.toLowerCase().includes('khanewal')) ||
      (selectedSite === 'Mattital Road' && (file.site.toLowerCase().includes('mattital') || file.site.toLowerCase().includes('matttal'))) ||
      (selectedSite === 'Bosan Road' && file.site.toLowerCase().includes('bosan')) ||
      file.site === selectedSite;

    const matchesStatus = selectedStatus === 'ALL' || file.status === selectedStatus;

    return matchesSearch && matchesSite && matchesStatus;
  });

  const totalCashDeals = filteredFiles.reduce((acc, f) => acc + f.totalCashPrice, 0);
  const totalCashPaid = filteredFiles.reduce((acc, f) => acc + f.tokenOrBayanaPaid, 0);
  const totalCashRemaining = filteredFiles.reduce((acc, f) => acc + f.remainingCashPayable, 0);

  return (
    <div className="space-y-5">
      {/* Header and Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">Cash Files Management</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
              {filteredFiles.length} of {files.length} Files
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Locations: <strong>Khanewal Road, Mattital Road, Bosan Road</strong> with <strong>Mozajat (Revenue Mauza)</strong> &amp; Khasra Numbers
          </p>
        </div>

        <button
          onClick={onNewFile}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Create New Cash File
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
              placeholder="Search by Cash File No, Mozajat (Mauza), Khasra No, Buyer Name, CNIC..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-medium text-slate-700 focus:outline-none focus:border-teal-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active (Bayana Paid / Balance Pending)</option>
              <option value="Complete">Complete (100% Cash Paid)</option>
              <option value="Transferred">Transferred</option>
            </select>
          </div>
        </div>

        {/* Sites Pills: Khanewal Road, Mattital Road, Bosan Road */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-teal-600" />
            Road Site:
          </span>
          {(['ALL', 'Khanewal Road', 'Mattital Road', 'Bosan Road'] as const).map((site) => (
            <button
              key={site}
              onClick={() => setSelectedSite(site)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                selectedSite === site
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {site === 'ALL' ? 'All Road Sites' : site}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="flex flex-wrap items-center justify-between text-xs px-2 text-slate-600">
        <div>
          Showing <strong>{filteredFiles.length}</strong> cash files
        </div>
        <div className="flex items-center gap-4">
          <span>Total Deal Value: <strong className="text-slate-900">{formatPKR(totalCashDeals)}</strong></span>
          <span>Cash Collected: <strong className="text-teal-700">{formatPKR(totalCashPaid)}</strong></span>
          <span>Remaining: <strong className="text-amber-700">{formatPKR(totalCashRemaining)}</strong></span>
        </div>
      </div>

      {/* Cash Files Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {filteredFiles.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Banknote className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-700">No cash files found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              No cash files match your current filters. Add a new cash file for Khanewal Road, Mattital Road, or Bosan Road Mozajat.
            </p>
            <button
              onClick={onNewFile}
              className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-600 text-white text-xs font-semibold shadow-sm hover:bg-teal-500"
            >
              <Plus className="w-4 h-4" />
              Create First Cash File
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Cash File No</th>
                  <th className="py-3 px-4">Road Site</th>
                  <th className="py-3 px-4">Mozajat (Mauza) / Khasra</th>
                  <th className="py-3 px-4">Plot / Land Area</th>
                  <th className="py-3 px-4">Buyer Particulars</th>
                  <th className="py-3 px-4">Financial Status</th>
                  <th className="py-3 px-4">Registry / Intiqal</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFiles.map((file) => {
                  const isFullyPaid = file.remainingCashPayable === 0;

                  return (
                    <tr key={file.id} className="hover:bg-slate-50/80 transition">
                      {/* File No */}
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        <button
                          onClick={() => onSelectFile(file)}
                          className="text-teal-700 hover:underline"
                        >
                          {file.fileNo}
                        </button>
                        <div className="text-[10px] text-slate-400 font-normal">
                          {file.bookingDate}
                        </div>
                      </td>

                      {/* Site */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-800 border border-slate-200">
                          <MapPin className="w-3 h-3 text-teal-600" />
                          {file.site}
                        </span>
                      </td>

                      {/* Mozajat & Khasra */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">{file.mozajat}</div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {file.khasraNo ? `Khasra: ${file.khasraNo}` : 'Khasra: Pending'}
                        </div>
                      </td>

                      {/* Land Area */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{file.sizeDescription}</div>
                        <div className="text-[10px] text-slate-400">{file.dimensions || `${file.marlas} Marla`}</div>
                      </td>

                      {/* Buyer */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{file.currentOwner.fullName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {file.currentOwner.cnic} • {file.currentOwner.phone}
                        </div>
                      </td>

                      {/* Financial Status */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{formatPKR(file.totalCashPrice)}</div>
                        <div className="text-[10px] text-slate-500">
                          Paid: <strong className="text-teal-700">{formatPKR(file.tokenOrBayanaPaid)}</strong>
                        </div>
                        {file.remainingCashPayable > 0 ? (
                          <div className="text-[10px] text-amber-600 font-semibold">
                            Bal: {formatPKR(file.remainingCashPayable)}
                          </div>
                        ) : (
                          <span className="inline-block px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">
                            100% Cleared
                          </span>
                        )}
                      </td>

                      {/* Registry Status */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                          file.registryIntiqalStatus === 'Registered / Intiqal Complete' || file.registryIntiqalStatus === 'Fard Issued'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {file.registryIntiqalStatus}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onSelectFile(file)}
                            title="View Cash File Details"
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {file.remainingCashPayable > 0 && (
                            <button
                              onClick={() => onRecordCashPayment(file)}
                              title="Clear Balance / Record Payment"
                              className="p-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 transition"
                            >
                              <DollarSign className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => onTransferFile(file)}
                            title="Transfer Ownership"
                            className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition"
                          >
                            <ArrowLeftRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Are you sure you want to delete cash file ${file.fileNo}?`)) {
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
