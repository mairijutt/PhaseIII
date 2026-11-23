import React, { useState } from 'react';
import { ArrowLeftRight, Search, FileText, CheckCircle2, Building2 } from 'lucide-react';
import { InstallmentFile, CashFile, FileTransferRecord, TransferApplication } from '../types';
import { formatPKR } from '../services/storageService';

interface TransfersListProps {
  installmentFiles: InstallmentFile[];
  cashFiles: CashFile[];
  transferApplications?: TransferApplication[];
  onSelectInstallmentFile: (file: InstallmentFile) => void;
  onSelectCashFile: (file: CashFile) => void;
  onViewTransferApp?: (app: TransferApplication) => void;
}

interface TransferItem {
  record: FileTransferRecord;
  fileType: 'Installment' | 'Cash';
  fileNo: string;
  sourceFile: InstallmentFile | CashFile;
}

export const TransfersList: React.FC<TransfersListProps> = ({
  installmentFiles,
  cashFiles,
  transferApplications = [],
  onSelectInstallmentFile,
  onSelectCashFile,
  onViewTransferApp,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Collect all transfer records
  const allTransfers: TransferItem[] = [];

  installmentFiles.forEach((file) => {
    (file.transferHistory || []).forEach((record) => {
      allTransfers.push({
        record,
        fileType: 'Installment',
        fileNo: file.fileNo,
        sourceFile: file,
      });
    });
  });

  cashFiles.forEach((file) => {
    (file.transferHistory || []).forEach((record) => {
      allTransfers.push({
        record,
        fileType: 'Cash',
        fileNo: file.fileNo,
        sourceFile: file,
      });
    });
  });

  // Sort by date descending
  allTransfers.sort(
    (a, b) => new Date(b.record.transferDate).getTime() - new Date(a.record.transferDate).getTime()
  );

  const filteredTransfers = allTransfers.filter((item) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    return (
      item.fileNo.toLowerCase().includes(term) ||
      item.record.transferNo.toLowerCase().includes(term) ||
      item.record.affidavitNo.toLowerCase().includes(term) ||
      item.record.previousOwner.fullName.toLowerCase().includes(term) ||
      item.record.previousOwner.cnic.toLowerCase().includes(term) ||
      item.record.newOwner.fullName.toLowerCase().includes(term) ||
      item.record.newOwner.cnic.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">Official Transfer &amp; Mutation Ledger</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
              {allTransfers.length} Executed Transfers
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Complete legal audit log of ownership transfers for Installment &amp; Cash files
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search transfers by Transfer No, File No, Affidavit #, or CNIC..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {filteredTransfers.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <ArrowLeftRight className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-700">No transfer records found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              When an installment or cash file is legally transferred from a member to a purchaser, the mutation certificate and audit log will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Transfer # / Date</th>
                  <th className="py-3 px-4">File Type &amp; No</th>
                  <th className="py-3 px-4">Transferor (Old Owner)</th>
                  <th className="py-3 px-4">Transferee (New Owner)</th>
                  <th className="py-3 px-4">Transfer Fee</th>
                  <th className="py-3 px-4">Affidavit # / Officer</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransfers.map(({ record, fileType, fileNo, sourceFile }) => (
                  <tr key={record.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 font-mono">
                      <div className="font-bold text-slate-900">{record.transferNo}</div>
                      <div className="text-[10px] text-slate-400">{record.transferDate}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-emerald-800">{fileNo}</span>
                      <span className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
                        {fileType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">{record.previousOwner.fullName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{record.previousOwner.cnic}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-indigo-900">{record.newOwner.fullName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{record.newOwner.cnic}</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {formatPKR(record.transferFee)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-medium text-slate-700">{record.affidavitNo}</div>
                      <div className="text-[10px] text-slate-400">{record.transferOfficer}</div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => {
                          const matchedApp = transferApplications.find(
                            (app) =>
                              app.applicationNo === record.transferNo ||
                              record.id === `trn-${app.id}` ||
                              record.id === `tr-${app.id}`
                          );
                          if (matchedApp && onViewTransferApp) {
                            onViewTransferApp(matchedApp);
                            return;
                          }
                          if (fileType === 'Installment') {
                            onSelectInstallmentFile(sourceFile as InstallmentFile);
                          } else {
                            onSelectCashFile(sourceFile as CashFile);
                          }
                        }}
                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition"
                      >
                        View File
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
