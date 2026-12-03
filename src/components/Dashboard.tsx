import React from 'react';
import { 
  Building2,
  Calendar, 
  Clock, 
  MessageSquare,
  Layers, 
  Banknote,
  Plus, 
  ArrowRight,
  UserCheck,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  FileCheck2,
  Pencil
} from 'lucide-react';
import { 
  InstallmentFile, 
  CashFile, 
  TransferSlotAppointment, 
  TransferApplication, 
  UserSession,
  InstallmentCategory 
} from '../types';
import { OFFICER_ACCOUNTS } from '../data/initialData';
import type { FilesSubTab } from './views/FilesListView';

interface DashboardProps {
  installmentFiles: InstallmentFile[];
  cashFiles: CashFile[];
  appointments: TransferSlotAppointment[];
  allAppointments?: TransferSlotAppointment[];
  transferApplications: TransferApplication[];
  currentUser: UserSession;
  smsCount: number;
  onScheduleSlot: () => void;
  onEditSlot?: (appointment: TransferSlotAppointment) => void;
  onStartTransferApplication: (appointment: TransferSlotAppointment) => void;
  onSelectInstallmentFile: (file: InstallmentFile) => void;
  onSelectCashFile: (file: CashFile) => void;
  onAddNewFile: () => void;
  onNavigateToDeploymentHub: () => void;
  onNavigateToAppointments: (accountId?: string) => void;
  onNavigateToSavedDeeds?: (
    appId?: string,
    statusFilter?: 'PENDING' | 'COMPLETED' | 'ALL'
  ) => void;
  onNavigateToFiles?: (
    subTab: FilesSubTab,
    options?: { category?: InstallmentCategory | 'ALL'; site?: string }
  ) => void;
  onNavigateToSMSLogs?: () => void;
  onDownloadHostingerZip: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  installmentFiles,
  cashFiles,
  appointments,
  allAppointments,
  transferApplications,
  currentUser,
  smsCount,
  onScheduleSlot,
  onEditSlot,
  onStartTransferApplication,
  onSelectInstallmentFile,
  onSelectCashFile,
  onAddNewFile,
  onNavigateToAppointments,
  onNavigateToSavedDeeds,
  onNavigateToFiles,
  onNavigateToSMSLogs,
}) => {
  const isOfficer = currentUser.role === 'transfer_officer';
  const isTransferManager = currentUser.role === 'transfer_manager';
  const canAddFiles = currentUser.role === 'super_admin' || currentUser.role === 'admin';

  // Scheduled slots for queue
  const scheduledSlots = appointments.filter((a) => a.status === 'Scheduled');
  const pendingManagerDeeds = transferApplications.filter((a) => a.status !== 'Completed');
  const completedManagerDeeds = transferApplications.filter((a) => a.status === 'Completed');
  const completedTransfersFeeTotal = completedManagerDeeds.reduce(
    (sum, app) => sum + (Number(app.transferFeeAmount) || 0),
    0
  );

  // Quota breakdown counts (for Admin / Super Admin)
  const categoryCounts: Record<InstallmentCategory, number> = {
    Wapda: installmentFiles.filter((f) => f.category === 'Wapda').length,
    Mapco: installmentFiles.filter((f) => f.category === 'Mapco').length,
    Govt: installmentFiles.filter((f) => f.category === 'Govt').length,
    'General Public': installmentFiles.filter((f) => f.category === 'General Public').length,
  };

  // Sites breakdown counts (for Admin / Super Admin)
  const khanewalCount = cashFiles.filter((f) => f.site.toLowerCase().includes('khanewal')).length;
  const mattitalCount = cashFiles.filter((f) => f.site.toLowerCase().includes('mattital')).length;
  const bosanCount = cashFiles.filter((f) => f.site.toLowerCase().includes('bosan')).length;

  return (
    <div className="space-y-6">
      {/* 1. Executive Top Header with Prominent Official Logo */}
      <div className="bg-gradient-to-r from-[#293241] via-[#293241] to-[#3d5a80] text-white rounded-2xl border border-[#3d5a80] shadow-md p-6 sm:p-7 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-full bg-radial from-white/5 to-transparent pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative z-10">
          <div className="flex items-center gap-5">
            {/* Big Official Logo */}
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white p-2 border-2 border-[#98c1d9] shadow-xl flex items-center justify-center shrink-0 transition-transform hover:scale-105">
              <img
                src="/assets/aistudio/PHASE-III_logo_f401bc18.png"
                alt="W.E.C.H.S. Multan Phase-III Official Emblem"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#ee6c4d] text-white shadow-xs">
                  W.E.C.H.S. Multan Phase III
                </span>
                <span className="text-xs text-[#98c1d9] font-medium hidden sm:inline">•</span>
                <span className="text-xs text-[#e0fbfc] font-medium hidden sm:inline">
                  {isOfficer
                    ? currentUser.accountLabel || 'Officer Counter Desk'
                    : isTransferManager
                    ? 'Deed Printing, Physical Biometrics & Scan Finalization'
                    : 'Transfer & Land Directorate'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
                {isOfficer
                  ? `${currentUser.accountLabel || 'Transfer Officer'} Dashboard`
                  : isTransferManager
                  ? 'Transfer Manager Dashboard'
                  : 'Executive Transfer Dashboard'}
              </h1>
            </div>
          </div>

          {/* Quick Primary Actions */}
          <div className="flex items-center gap-3 flex-wrap shrink-0">
            {isTransferManager ? (
              onNavigateToSavedDeeds && (
                <button
                  onClick={() => onNavigateToSavedDeeds()}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#ee6c4d] hover:bg-[#e05837] text-white text-xs font-black shadow-md shadow-[#ee6c4d]/30 border border-[#ee6c4d] transition active:scale-95"
                >
                  <FileCheck2 className="w-4 h-4 text-white" />
                  <span>Open Saved Transfer Deeds ({pendingManagerDeeds.length})</span>
                </button>
              )
            ) : (
              <button
                onClick={onScheduleSlot}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#ee6c4d] hover:bg-[#e05837] text-white text-xs font-black shadow-md shadow-[#ee6c4d]/30 border border-[#ee6c4d] transition active:scale-95"
              >
                <Calendar className="w-4 h-4 text-white" />
                <span>Schedule Transfer Slot</span>
              </button>
            )}

            {canAddFiles && (
              <button
                onClick={onAddNewFile}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#e0fbfc] hover:bg-white text-[#293241] border border-[#98c1d9] text-xs font-black shadow-sm transition active:scale-95"
                title="Add New File"
              >
                <Plus className="w-4 h-4 text-[#3d5a80]" />
                <span>+ Add File</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Key Metrics Row */}
      {isTransferManager ? (
        /* Transfer Manager View: 3 Clickable Cards */
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div
            onClick={() => onNavigateToSavedDeeds?.(undefined, 'PENDING')}
            className="bg-white rounded-2xl p-5 border border-[#98c1d9]/60 shadow-xs hover:border-[#ee6c4d] hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-[#293241]">
                Pending Print &amp; Scan
              </span>
              <div className="w-10 h-10 rounded-xl bg-[#ee6c4d]/10 text-[#ee6c4d] flex items-center justify-center group-hover:bg-[#ee6c4d] group-hover:text-white transition">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-black text-[#293241] tracking-tight">
                {pendingManagerDeeds.length} Deeds
              </div>
              <div className="mt-1 text-xs text-slate-500 flex items-center justify-between gap-2">
                <span className="truncate">Awaiting print, thumb/sign &amp; scan</span>
                <span className="text-[#ee6c4d] font-bold group-hover:translate-x-0.5 transition flex items-center gap-0.5 shrink-0">
                  Open <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </div>

          <div
            onClick={() => onNavigateToSavedDeeds?.(undefined, 'COMPLETED')}
            className="bg-white rounded-2xl p-5 border border-[#98c1d9]/60 shadow-xs hover:border-emerald-500 hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-[#293241]">
                Completed Transfers
              </span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200 group-hover:bg-emerald-600 group-hover:text-white transition">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-black text-[#293241] tracking-tight">
                {completedManagerDeeds.length} Done
              </div>
              <div className="mt-1 text-xs text-emerald-700 font-semibold flex items-center justify-between gap-2">
                <span className="truncate">Archived &amp; transferred</span>
                <span className="font-bold group-hover:translate-x-0.5 transition flex items-center gap-0.5 shrink-0">
                  View <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </div>

          <div
            onClick={() => onNavigateToSavedDeeds?.(undefined, 'ALL')}
            className="bg-white rounded-2xl p-5 border border-[#98c1d9]/60 shadow-xs hover:border-[#3d5a80] hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-[#293241]">
                Total Saved Deeds
              </span>
              <div className="w-10 h-10 rounded-xl bg-[#e0fbfc] text-[#3d5a80] flex items-center justify-center border border-[#98c1d9] group-hover:bg-[#3d5a80] group-hover:text-white transition">
                <FileCheck2 className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-black text-[#293241] tracking-tight">
                {transferApplications.length} Files
              </div>
              <div className="mt-1 text-xs text-[#3d5a80] font-semibold flex items-center justify-between gap-2">
                <span className="truncate">All officer-submitted deeds</span>
                <span className="font-bold group-hover:translate-x-0.5 transition flex items-center gap-0.5 shrink-0">
                  View All <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : isOfficer ? (
        /* Transfer Officer View: 2 Clickable Cards */
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Card 1: Total Transferred (Officer) */}
          <div
            onClick={() => onNavigateToSavedDeeds?.(undefined, 'ALL')}
            className="bg-white rounded-2xl p-5 border border-[#98c1d9]/60 shadow-xs hover:border-[#3d5a80] hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-[#293241]">
                Total Transferred
              </span>
              <div className="w-10 h-10 rounded-xl bg-[#e0fbfc] text-[#293241] flex items-center justify-center border border-[#98c1d9] group-hover:bg-[#3d5a80] group-hover:text-white transition">
                <Layers className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-black text-[#293241] tracking-tight">
                {transferApplications.length} Files
              </div>
              <div className="mt-1 text-xs text-slate-500 flex items-center justify-between gap-2">
                <span className="font-bold text-[#3d5a80] truncate">Transferred from this Account</span>
                <span className="text-[#3d5a80] font-bold group-hover:translate-x-0.5 transition flex items-center gap-0.5 shrink-0">
                  View Deeds <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Transfer Queue (Officer) */}
          <div
            onClick={() => onNavigateToAppointments()}
            className="bg-white rounded-2xl p-5 border border-[#98c1d9]/60 shadow-xs hover:border-[#ee6c4d] hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-[#293241]">
                Transfer Queue
              </span>
              <div className="w-10 h-10 rounded-xl bg-[#ee6c4d]/10 text-[#ee6c4d] flex items-center justify-center group-hover:bg-[#ee6c4d] group-hover:text-white transition">
                <Calendar className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-black text-[#293241] tracking-tight">
                {scheduledSlots.length} Pending
              </div>
              <div className="mt-1 text-xs text-slate-500 flex items-center justify-between">
                <span>{transferApplications.length} Deeds Submitted</span>
                <span className="text-[#ee6c4d] font-bold group-hover:translate-x-0.5 transition flex items-center gap-0.5">
                  View Queue <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Super Admin & Admin View: 4 Clickable Cards */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Registered */}
          <div
            onClick={() => onNavigateToFiles?.('installment', { category: 'ALL', site: 'ALL' })}
            className="bg-white rounded-2xl p-5 border border-[#98c1d9]/60 shadow-xs hover:border-[#3d5a80] hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-[#293241]">
                Total Registered
              </span>
              <div className="w-10 h-10 rounded-xl bg-[#e0fbfc] text-[#293241] flex items-center justify-center border border-[#98c1d9] group-hover:bg-[#3d5a80] group-hover:text-white transition">
                <Layers className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-black text-[#293241] tracking-tight">
                {installmentFiles.length + cashFiles.length} Files
              </div>
              <div className="mt-1 text-xs text-slate-500 flex items-center justify-between gap-2">
                <span className="truncate">
                  <span className="font-bold text-[#3d5a80]">{installmentFiles.length} Inst</span> •{' '}
                  <span className="font-bold text-[#293241]">{cashFiles.length} Cash</span>
                </span>
                <span className="text-[#3d5a80] font-bold group-hover:translate-x-0.5 transition flex items-center gap-0.5 shrink-0">
                  Files <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Transfer Queue */}
          <div
            onClick={() => onNavigateToAppointments()}
            className="bg-white rounded-2xl p-5 border border-[#98c1d9]/60 shadow-xs hover:border-[#ee6c4d] hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-[#293241]">
                Transfer Queue
              </span>
              <div className="w-10 h-10 rounded-xl bg-[#ee6c4d]/10 text-[#ee6c4d] flex items-center justify-center group-hover:bg-[#ee6c4d] group-hover:text-white transition">
                <Calendar className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-black text-[#293241] tracking-tight">
                {scheduledSlots.length} Pending
              </div>
              <div className="mt-1 text-xs text-slate-500 flex items-center justify-between">
                <span>{appointments.length} Total Scheduled</span>
                <span className="text-[#ee6c4d] font-bold group-hover:translate-x-0.5 transition flex items-center gap-0.5">
                  View <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Total Fee Collection */}
          <div
            onClick={() => onNavigateToSavedDeeds?.(undefined, 'COMPLETED')}
            className="bg-white rounded-2xl p-5 border border-[#98c1d9]/60 shadow-xs hover:border-emerald-500 hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-[#293241]">
                Total Fee Collection
              </span>
              <div className="w-10 h-10 rounded-xl bg-[#e0fbfc] text-[#3d5a80] flex items-center justify-center border border-[#98c1d9] group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 transition">
                <Banknote className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-black text-[#293241] tracking-tight">
                Rs. {completedTransfersFeeTotal.toLocaleString()}
              </div>
              <div className="mt-1 text-xs text-[#3d5a80] font-semibold flex items-center justify-between gap-2">
                <span className="truncate">
                  {completedManagerDeeds.length} Completed {completedManagerDeeds.length === 1 ? 'Transfer' : 'Transfers'}
                </span>
                <span className="text-emerald-700 font-bold group-hover:translate-x-0.5 transition flex items-center gap-0.5 shrink-0">
                  Deeds <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </div>

          {/* Card 4: SMS Confirmations */}
          <div
            onClick={() => onNavigateToSMSLogs?.()}
            className="bg-white rounded-2xl p-5 border border-[#98c1d9]/60 shadow-xs hover:border-[#3d5a80] hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-[#293241]">
                SMS Confirmations
              </span>
              <div className="w-10 h-10 rounded-xl bg-[#e0fbfc] text-[#3d5a80] flex items-center justify-center border border-[#98c1d9] group-hover:bg-[#3d5a80] group-hover:text-white transition">
                <MessageSquare className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-black text-[#293241] tracking-tight">
                {smsCount} Delivered
              </div>
              <div className="mt-1 text-xs text-[#3d5a80] font-bold flex items-center justify-between gap-2">
                <span className="flex items-center gap-1 truncate">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate">100% Buyer &amp; Seller</span>
                </span>
                <span className="font-bold group-hover:translate-x-0.5 transition flex items-center gap-0.5 shrink-0">
                  Logs <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Operational Section */}
      {isTransferManager ? (
        <div className="bg-white rounded-2xl border border-[#98c1d9]/60 shadow-xs p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-[#3d5a80]" />
                <h2 className="text-sm font-black text-[#293241]">
                  Saved Transfer Deeds Queue
                </h2>
              </div>
              <p className="text-[11px] text-[#3d5a80]">
                Open any saved deed to print, obtain Seller &amp; Buyer ink thumb impressions &amp; signatures, upload scanned copies, and complete the transfer.
              </p>
            </div>
            {onNavigateToSavedDeeds && (
              <button
                onClick={() => onNavigateToSavedDeeds()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3d5a80] hover:bg-[#293241] text-white text-[11px] font-bold transition shrink-0"
              >
                <span>View All Saved Deeds</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {transferApplications.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-xs">
              <FileCheck2 className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
              <p className="font-bold text-slate-700">No Saved Transfer Deeds Yet</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Transfer deeds saved by Counter Officers will appear here for printing and scan upload.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {transferApplications.slice(0, 8).map((app) => {
                const fileNo = app.installmentFileNo || app.cashFileNo || 'Direct';
                const isDone = app.status === 'Completed';
                return (
                  <div
                    key={app.id}
                    onClick={() => onNavigateToSavedDeeds && onNavigateToSavedDeeds(app.id, 'ALL')}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-[#e0fbfc]/20 hover:border-[#98c1d9] hover:shadow-sm transition cursor-pointer flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-[#293241] text-[11px] px-1.5 py-0.5 rounded bg-white border border-slate-200">
                          {app.applicationNo}
                        </span>
                        <span
                          className={`font-bold text-[10px] px-1.5 py-0.5 rounded ${
                            isDone
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-amber-100 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {isDone ? 'Transfer Done' : 'Pending Print & Scan'}
                        </span>
                      </div>
                      <div className="font-bold text-[#293241] truncate mt-1">
                        {app.buyerName} <span className="text-[#ee6c4d] font-normal">&larr;</span> {app.sellerName}
                      </div>
                      <div className="text-[10px] text-[#3d5a80] truncate font-medium">
                        File: {fileNo} ({app.fileCategoryType}) • {app.counterName} • Scans: {app.scannedDocuments?.length || 0}
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigateToSavedDeeds && onNavigateToSavedDeeds(app.id, 'ALL');
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-white font-bold text-[11px] shadow-2xs transition shrink-0 ${
                        isDone
                          ? 'bg-emerald-600 hover:bg-emerald-700'
                          : 'bg-[#ee6c4d] hover:bg-[#e05837]'
                      }`}
                    >
                      {isDone ? 'View' : 'Open Form'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : isOfficer ? (
        /* Transfer Officer View: Full Width Upcoming Appointments Allocated by Admin */
        <div className="bg-white rounded-2xl border border-[#98c1d9]/60 shadow-xs p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#3d5a80]" />
                <h2 className="text-sm font-black text-[#293241]">
                  Upcoming Appointments (Allocated by Admin)
                </h2>
              </div>
              <p className="text-[11px] text-[#3d5a80]">
                Parties due at your assigned counter desk as allocated by Admin
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onScheduleSlot}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ee6c4d] hover:bg-[#e05837] text-white text-[11px] font-bold shadow-2xs transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Book Slot</span>
              </button>
              <button
                onClick={() => onNavigateToAppointments()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#e0fbfc] hover:bg-white text-[#293241] border border-[#98c1d9] text-[11px] font-bold transition"
              >
                <span>Full Schedule ({appointments.length})</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#3d5a80]" />
              </button>
            </div>
          </div>

          <div className="mt-3">
            {scheduledSlots.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs">
                <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
                <p className="font-bold text-slate-700">No Pending Slots in Queue</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  No pending appointments currently allocated by Admin to your counter desk.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {scheduledSlots.map((apt) => (
                  <div
                    key={apt.id}
                    onClick={() => onStartTransferApplication(apt)}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-[#e0fbfc]/20 hover:border-[#98c1d9] hover:shadow-sm transition cursor-pointer flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#293241] text-[11px] px-1.5 py-0.5 rounded bg-white border border-slate-200">
                          {apt.tokenNumber}
                        </span>
                        <span className="font-bold text-[#3d5a80] text-[10px] px-1.5 py-0.5 rounded bg-[#e0fbfc] border border-[#98c1d9]/60">
                          {apt.slotTime}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {apt.slotDate}
                        </span>
                      </div>
                      <div className="font-bold text-[#293241] truncate mt-1">
                        {apt.buyerName} <span className="text-[#ee6c4d] font-normal">&larr;</span> {apt.sellerName}
                      </div>
                      <div className="text-[10px] text-[#3d5a80] truncate font-medium">
                        {apt.accountName.split('(')[0]} • {apt.officerName} {apt.fileNoHint ? `• File: ${apt.fileNoHint}` : ''}
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onStartTransferApplication(apt);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-[#3d5a80] hover:bg-[#293241] text-white font-bold text-[11px] shadow-2xs transition shrink-0"
                    >
                      Start
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Super Admin & Admin View: 2 Officer Desks (7 cols) + Upcoming Appointments (5 cols) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column (7 Cols): Transfer Officers Counter Load (Account 1 & Account 2) */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#98c1d9]/60 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#3d5a80]" />
                  <h2 className="text-sm font-black text-[#293241]">
                    Transfer Officer Desks (2 Counter Accounts)
                  </h2>
                </div>
                <p className="text-[11px] text-[#3d5a80]">
                  Operational status and booked slots across Counters A &amp; B
                </p>
              </div>
              <button
                onClick={() => onNavigateToAppointments()}
                className="text-xs font-bold text-[#3d5a80] hover:text-[#293241] flex items-center gap-1"
              >
                <span>Schedule View</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {OFFICER_ACCOUNTS.map((acc) => {
                const deskAppointments = allAppointments || appointments;
                const accSlots = deskAppointments.filter((a) => a.accountId === acc.id);
                const pendingSlot = accSlots.find((a) => a.status === 'Scheduled');

                return (
                  <div
                    key={acc.id}
                    onClick={() => onNavigateToAppointments(acc.id)}
                    className="p-3.5 rounded-xl border border-[#98c1d9]/60 bg-slate-50/70 hover:bg-[#e0fbfc]/20 hover:border-[#3d5a80] hover:shadow-sm transition cursor-pointer flex flex-col justify-between space-y-2.5 group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded text-[11px] font-black bg-[#293241] text-[#e0fbfc] font-mono">
                          {acc.accountNumber}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          accSlots.length > 0
                            ? 'bg-[#e0fbfc] text-[#293241] border border-[#98c1d9]'
                            : 'bg-slate-200/80 text-slate-600'
                        }`}
                      >
                        {accSlots.length} Booked
                      </span>
                    </div>

                    <div>
                      <div className="font-bold text-xs text-[#293241] truncate group-hover:text-[#3d5a80]">
                        {acc.officerName}
                      </div>
                      <div className="text-[11px] text-[#3d5a80] font-semibold truncate">
                        {acc.counterName} • {acc.roomNo}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-xs">
                      {pendingSlot ? (
                        <span className="text-[10px] text-slate-700 font-medium truncate">
                          Next: <strong className="text-[#3d5a80]">{pendingSlot.slotTime}</strong>
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400">Counter Available</span>
                      )}

                      {pendingSlot ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onStartTransferApplication(pendingSlot);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#3d5a80] hover:bg-[#293241] text-white font-bold text-[10px] transition shrink-0"
                        >
                          Start
                        </button>
                      ) : (
                        <span className="text-[10px] font-bold text-[#3d5a80] group-hover:translate-x-0.5 transition inline-flex items-center gap-0.5">
                          Schedule <ArrowRight className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column (5 Cols): Up Next Queue */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#98c1d9]/60 shadow-xs p-5 space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#3d5a80]" />
                    <h2 className="text-sm font-black text-[#293241]">
                      Upcoming Appointments
                    </h2>
                  </div>
                  <p className="text-[11px] text-[#3d5a80]">
                    Parties due at their assigned counters
                  </p>
                </div>
                <button
                  onClick={onScheduleSlot}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#ee6c4d] hover:bg-[#e05837] text-white text-[11px] font-bold shadow-2xs transition"
                >
                  <Plus className="w-3 h-3" />
                  <span>Book</span>
                </button>
              </div>

              <div className="mt-3 space-y-2.5">
                {scheduledSlots.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 text-xs">
                    <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
                    <p className="font-semibold text-slate-700">No Pending Slots in Queue</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Click "Book" to schedule buyer and seller with SMS confirmation.
                    </p>
                  </div>
                ) : (
                  scheduledSlots.slice(0, 4).map((apt) => (
                    <div
                      key={apt.id}
                      onClick={() => onNavigateToAppointments(apt.accountId)}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-[#e0fbfc]/20 hover:border-[#98c1d9] hover:shadow-sm transition cursor-pointer flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[#293241] text-[11px]">
                            {apt.tokenNumber}
                          </span>
                          <span className="font-bold text-[#3d5a80] text-[10px] px-1.5 py-0.5 rounded bg-[#e0fbfc] border border-[#98c1d9]/60">
                            {apt.slotTime}
                          </span>
                        </div>
                        <div className="font-bold text-[#293241] truncate mt-1">
                          {apt.buyerName} <span className="text-slate-400 font-normal">&larr;</span> {apt.sellerName}
                        </div>
                        <div className="text-[10px] text-[#3d5a80] truncate font-medium">
                          {apt.accountName.split('(')[0]} • {apt.officerName}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {canAddFiles &&
                          onEditSlot &&
                          apt.status === 'Scheduled' &&
                          !apt.transferApplicationId &&
                          !transferApplications.some((a) => a.appointmentId === apt.id) && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditSlot(apt);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-[11px] transition inline-flex items-center gap-1"
                              title="Edit Schedule (Before Transfer Starts)"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                          )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onStartTransferApplication(apt);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#3d5a80] hover:bg-[#293241] text-white font-bold text-[11px] shadow-2xs transition shrink-0"
                        >
                          Start
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Showing active slots</span>
              <button
                onClick={() => onNavigateToAppointments()}
                className="font-bold text-[#3d5a80] hover:text-[#293241] flex items-center gap-1"
              >
                <span>Full Schedule Queue ({appointments.length})</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Portfolio Quotas & Land Health (Super Admin & Admin only, hidden for Officer & Transfer Manager) */}
      {!isOfficer && !isTransferManager && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <h2 className="text-sm font-extrabold text-slate-900">
                  Phase III Quotas &amp; Site Distribution
                </h2>
              </div>
              <p className="text-[11px] text-slate-500">
                Installment file quotas and road sites portfolio breakdown
              </p>
            </div>
            <button
              onClick={() => onNavigateToFiles?.('installment', { category: 'ALL', site: 'ALL' })}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
            >
              <span>Browse Complete Portfolio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-4">
            {/* Left: Installment Quotas */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <button
                  type="button"
                  onClick={() => onNavigateToFiles?.('installment', { category: 'ALL' })}
                  className="flex items-center gap-1.5 hover:text-emerald-700 transition"
                >
                  <Layers className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Installment Quotas (Sizes A20, B10, C7, D5)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateToFiles?.('installment', { category: 'ALL' })}
                  className="text-emerald-700 font-mono hover:underline"
                >
                  {installmentFiles.length} Files
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {(['Wapda', 'Mapco', 'Govt', 'General Public'] as InstallmentCategory[]).map((cat) => (
                  <div
                    key={cat}
                    onClick={() => onNavigateToFiles?.('installment', { category: cat })}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-emerald-400 hover:bg-emerald-50/50 hover:shadow-xs transition cursor-pointer"
                  >
                    <span className="text-[10px] font-semibold text-slate-500 block truncate">{cat}</span>
                    <span className="text-base font-black text-slate-900">{categoryCounts[cat]}</span>
                    <span className="text-[10px] text-emerald-700 font-semibold block">files &rarr;</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Cash Road Sites */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <button
                  type="button"
                  onClick={() => onNavigateToFiles?.('cash', { site: 'ALL' })}
                  className="flex items-center gap-1.5 hover:text-teal-700 transition"
                >
                  <Banknote className="w-3.5 h-3.5 text-teal-700" />
                  <span>Cash Files by Road / Mauza</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateToFiles?.('cash', { site: 'ALL' })}
                  className="text-teal-800 font-mono hover:underline"
                >
                  {cashFiles.length} Files
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div
                  onClick={() => onNavigateToFiles?.('cash', { site: 'Khanewal Road' })}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-teal-400 hover:bg-teal-50/50 hover:shadow-xs transition cursor-pointer"
                >
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-500 truncate">
                    <MapPin className="w-3 h-3 text-teal-600 shrink-0" />
                    <span className="truncate">Khanewal Rd</span>
                  </div>
                  <span className="text-base font-black text-slate-900">{khanewalCount}</span>
                  <span className="text-[10px] text-teal-700 font-semibold block truncate">Mauza Durana &rarr;</span>
                </div>

                <div
                  onClick={() => onNavigateToFiles?.('cash', { site: 'Mattital Road' })}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-teal-400 hover:bg-teal-50/50 hover:shadow-xs transition cursor-pointer"
                >
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-500 truncate">
                    <MapPin className="w-3 h-3 text-teal-600 shrink-0" />
                    <span className="truncate">Mattital Rd</span>
                  </div>
                  <span className="text-base font-black text-slate-900">{mattitalCount}</span>
                  <span className="text-[10px] text-teal-700 font-semibold block truncate">Mauza Mattital &rarr;</span>
                </div>

                <div
                  onClick={() => onNavigateToFiles?.('cash', { site: 'Bosan Road' })}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-teal-400 hover:bg-teal-50/50 hover:shadow-xs transition cursor-pointer"
                >
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-500 truncate">
                    <MapPin className="w-3 h-3 text-teal-600 shrink-0" />
                    <span className="truncate">Bosan Rd</span>
                  </div>
                  <span className="text-base font-black text-slate-900">{bosanCount}</span>
                  <span className="text-[10px] text-teal-700 font-semibold block truncate">Mauza Bosan &rarr;</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
