import React from 'react';
import { 
  Building2, 
  Calendar, 
  Clock, 
  MessageSquare, 
  FileCheck2, 
  Layers, 
  Banknote, 
  Plus, 
  ArrowRight, 
  UserCheck, 
  CheckCircle2, 
  MapPin, 
  ShieldCheck,
  TrendingUp,
  Download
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
import { formatPKR } from '../services/storageService';

interface DashboardProps {
  installmentFiles: InstallmentFile[];
  cashFiles: CashFile[];
  appointments: TransferSlotAppointment[];
  transferApplications: TransferApplication[];
  currentUser: UserSession;
  smsCount: number;
  onScheduleSlot: () => void;
  onStartTransferApplication: (appointment: TransferSlotAppointment) => void;
  onSelectInstallmentFile: (file: InstallmentFile) => void;
  onSelectCashFile: (file: CashFile) => void;
  onNewInstallmentFile: () => void;
  onNewCashFile: () => void;
  onNavigateToDeploymentHub: () => void;
  onNavigateToAppointments: () => void;
  onDownloadHostingerZip: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  installmentFiles,
  cashFiles,
  appointments,
  transferApplications,
  currentUser,
  smsCount,
  onScheduleSlot,
  onStartTransferApplication,
  onSelectInstallmentFile,
  onSelectCashFile,
  onNewInstallmentFile,
  onNewCashFile,
  onNavigateToDeploymentHub,
  onNavigateToAppointments,
  onDownloadHostingerZip,
}) => {
  const canAddFiles = currentUser.role === 'super_admin' || currentUser.role === 'admin';

  // Portfolio aggregates
  const totalInstallmentValue = installmentFiles.reduce((acc, f) => acc + f.totalPrice, 0);
  const totalCashValue = cashFiles.reduce((acc, f) => acc + f.totalCashPrice, 0);
  const totalPortfolioValue = totalInstallmentValue + totalCashValue;

  const totalTransferFeesCollected = transferApplications.reduce(
    (acc, a) => acc + (a.transferFeeAmount || 0),
    0
  );

  // Scheduled slots for today
  const todayStr = new Date().toISOString().split('T')[0];
  const scheduledSlots = appointments.filter((a) => a.status === 'Scheduled');
  const todayAppointments = appointments.filter((a) => a.slotDate === todayStr || a.status === 'Scheduled');

  // Quota breakdown counts
  const categoryCounts: Record<InstallmentCategory, number> = {
    Wapda: installmentFiles.filter((f) => f.category === 'Wapda').length,
    Mapco: installmentFiles.filter((f) => f.category === 'Mapco').length,
    Govt: installmentFiles.filter((f) => f.category === 'Govt').length,
    'General Public': installmentFiles.filter((f) => f.category === 'General Public').length,
  };

  // Sites breakdown counts
  const khanewalCount = cashFiles.filter((f) => f.site.toLowerCase().includes('khanewal')).length;
  const mattitalCount = cashFiles.filter((f) => f.site.toLowerCase().includes('mattital')).length;
  const bosanCount = cashFiles.filter((f) => f.site.toLowerCase().includes('bosan')).length;

  return (
    <div className="space-y-6">
      {/* 1. Executive Top Header (Concise & Clean) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-bold shadow-md shadow-emerald-950/20 shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                  WECHS Phase III Multan
                </span>
                <span className="text-xs text-slate-400 font-medium hidden sm:inline">•</span>
                <span className="text-xs text-slate-500 font-medium hidden sm:inline">
                  Transfer &amp; Land Directorate
                </span>
              </div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight mt-0.5">
                Executive Transfer Dashboard
              </h1>
            </div>
          </div>

          {/* Quick Primary Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={onScheduleSlot}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition"
            >
              <Calendar className="w-4 h-4" />
              <span>Schedule Transfer Slot</span>
            </button>

            {canAddFiles && (
              <div className="inline-flex items-center gap-1.5">
                <button
                  onClick={onNewInstallmentFile}
                  className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
                  title="Add Installment File"
                >
                  + Installment File
                </button>
                <button
                  onClick={onNewCashFile}
                  className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
                  title="Add Cash File"
                >
                  + Cash File
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Key Metrics Row (Distinct, Non-Repeating KPIs) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Scheduled Slots */}
        <div
          onClick={onNavigateToAppointments}
          className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-emerald-300 hover:shadow-sm transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Transfer Queue
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {scheduledSlots.length} Pending
            </div>
            <div className="mt-1 text-xs text-slate-500 flex items-center justify-between">
              <span>{appointments.length} total scheduled</span>
              <span className="text-emerald-700 font-bold group-hover:translate-x-0.5 transition flex items-center gap-0.5">
                View <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        </div>

        {/* Metric 2: SMS Confirmations */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              SMS Confirmations
            </span>
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {smsCount} Delivered
            </div>
            <p className="mt-1 text-xs text-teal-700 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
              <span>100% Buyer &amp; Seller Delivery</span>
            </p>
          </div>
        </div>

        {/* Metric 3: Executed Deeds & Fees */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Executed Deeds
            </span>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <FileCheck2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {transferApplications.length} Completed
            </div>
            <p className="mt-1 text-xs text-slate-500 truncate">
              {formatPKR(totalTransferFeesCollected)} fees recorded
            </p>
          </div>
        </div>

        {/* Metric 4: Registered Land Portfolio */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Files Registered
            </span>
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {installmentFiles.length + cashFiles.length} Files
            </div>
            <div className="mt-1 text-xs text-slate-500 flex items-center gap-2">
              <span className="font-semibold text-emerald-700">{installmentFiles.length} Inst</span>
              <span>•</span>
              <span className="font-semibold text-teal-700">{cashFiles.length} Cash</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Operational Section: 6 Officer Desks & Today's Up Next Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 Cols): Transfer Officers Counter Load (Account 1 to Account 6) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                <h2 className="text-sm font-extrabold text-slate-900">
                  Transfer Officer Desks (6 Counter Accounts)
                </h2>
              </div>
              <p className="text-[11px] text-slate-500">
                Operational status and booked slots across Counters A to F
              </p>
            </div>
            <button
              onClick={onNavigateToAppointments}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
            >
              <span>Schedule View</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {OFFICER_ACCOUNTS.map((acc) => {
              const accSlots = appointments.filter((a) => a.accountId === acc.id);
              const pendingSlot = accSlots.find((a) => a.status === 'Scheduled');

              return (
                <div
                  key={acc.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 hover:border-slate-300 transition flex flex-col justify-between space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[11px] font-black bg-slate-900 text-white font-mono">
                      {acc.accountNumber}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        accSlots.length > 0
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-slate-200/80 text-slate-600'
                      }`}
                    >
                      {accSlots.length} Booked
                    </span>
                  </div>

                  <div>
                    <div className="font-bold text-xs text-slate-900 truncate">
                      {acc.officerName}
                    </div>
                    <div className="text-[11px] text-emerald-800 font-semibold truncate">
                      {acc.counterName} • {acc.roomNo}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-xs">
                    {pendingSlot ? (
                      <span className="text-[10px] text-slate-700 font-medium truncate">
                        Next: <strong className="text-emerald-800">{pendingSlot.slotTime}</strong>
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400">Counter Available</span>
                    )}

                    {pendingSlot && (
                      <button
                        onClick={() => onStartTransferApplication(pendingSlot)}
                        className="px-2 py-0.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] transition shrink-0"
                      >
                        Start
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (5 Cols): Up Next Queue */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-600" />
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Upcoming Appointments
                  </h2>
                </div>
                <p className="text-[11px] text-slate-500">
                  Parties due at their assigned counters
                </p>
              </div>
              <button
                onClick={onScheduleSlot}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shadow-2xs transition"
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
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 transition flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900 text-[11px]">
                          {apt.tokenNumber}
                        </span>
                        <span className="font-bold text-emerald-800 text-[10px] px-1.5 py-0.2 rounded bg-emerald-100">
                          {apt.slotTime}
                        </span>
                      </div>
                      <div className="font-semibold text-slate-800 truncate mt-1">
                        {apt.buyerName} <span className="text-slate-400 font-normal">&larr;</span> {apt.sellerName}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {apt.accountName.split('(')[0]} • {apt.officerName}
                      </div>
                    </div>

                    <button
                      onClick={() => onStartTransferApplication(apt)}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] shadow-2xs transition shrink-0"
                    >
                      Start
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Showing active slots</span>
            <button
              onClick={onNavigateToAppointments}
              className="font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
            >
              <span>Full Schedule Queue ({appointments.length})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. Portfolio Quotas & Land Health (Unified, Non-Repeating Snapshot) */}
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
            onClick={() => {
              if (installmentFiles.length > 0) {
                onSelectInstallmentFile(installmentFiles[0]);
              }
            }}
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
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-600" />
                <span>Installment Quotas (Sizes A20, B10, C7, D5)</span>
              </span>
              <span className="text-emerald-700 font-mono">{installmentFiles.length} Files</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {(['Wapda', 'Mapco', 'Govt', 'General Public'] as InstallmentCategory[]).map((cat) => (
                <div
                  key={cat}
                  onClick={() => {
                    const match = installmentFiles.find((f) => f.category === cat);
                    if (match) onSelectInstallmentFile(match);
                  }}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-emerald-300 hover:bg-emerald-50/40 transition cursor-pointer"
                >
                  <span className="text-[10px] font-semibold text-slate-500 block truncate">{cat}</span>
                  <span className="text-base font-black text-slate-900">{categoryCounts[cat]}</span>
                  <span className="text-[10px] text-slate-400 block">files</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Cash Road Sites */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span className="flex items-center gap-1.5">
                <Banknote className="w-3.5 h-3.5 text-teal-700" />
                <span>Cash Files by Road / Mauza</span>
              </span>
              <span className="text-teal-800 font-mono">{cashFiles.length} Files</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <div
                onClick={() => {
                  const match = cashFiles.find((f) => f.site.toLowerCase().includes('khanewal'));
                  if (match) onSelectCashFile(match);
                }}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-teal-300 hover:bg-teal-50/40 transition cursor-pointer"
              >
                <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-500 truncate">
                  <MapPin className="w-3 h-3 text-teal-600 shrink-0" />
                  <span className="truncate">Khanewal Rd</span>
                </div>
                <span className="text-base font-black text-slate-900">{khanewalCount}</span>
                <span className="text-[10px] text-slate-400 block truncate">Mauza Durana</span>
              </div>

              <div
                onClick={() => {
                  const match = cashFiles.find((f) => f.site.toLowerCase().includes('mattital'));
                  if (match) onSelectCashFile(match);
                }}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-teal-300 hover:bg-teal-50/40 transition cursor-pointer"
              >
                <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-500 truncate">
                  <MapPin className="w-3 h-3 text-teal-600 shrink-0" />
                  <span className="truncate">Mattital Rd</span>
                </div>
                <span className="text-base font-black text-slate-900">{mattitalCount}</span>
                <span className="text-[10px] text-slate-400 block truncate">Mauza Mattital</span>
              </div>

              <div
                onClick={() => {
                  const match = cashFiles.find((f) => f.site.toLowerCase().includes('bosan'));
                  if (match) onSelectCashFile(match);
                }}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-teal-300 hover:bg-teal-50/40 transition cursor-pointer"
              >
                <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-500 truncate">
                  <MapPin className="w-3 h-3 text-teal-600 shrink-0" />
                  <span className="truncate">Bosan Rd</span>
                </div>
                <span className="text-base font-black text-slate-900">{bosanCount}</span>
                <span className="text-[10px] text-slate-400 block truncate">Mauza Bosan</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
