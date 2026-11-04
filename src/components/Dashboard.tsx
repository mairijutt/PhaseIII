import React from 'react';
import { 
  Building2, 
  Layers, 
  Banknote, 
  Calendar, 
  Clock, 
  TrendingUp, 
  MessageSquare, 
  Server, 
  Download, 
  Plus, 
  ArrowRight,
  ShieldCheck,
  UserCheck,
  FileCheck2,
  CheckCircle2,
  MapPin,
  Send
} from 'lucide-react';
import { 
  InstallmentFile, 
  CashFile, 
  TransferSlotAppointment, 
  TransferApplication, 
  UserSession,
  InstallmentCategory, 
  PlotSize, 
  PLOT_SIZE_CONFIG 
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

  // Aggregate Portfolio Financials
  const totalInstallmentBookingsValue = installmentFiles.reduce((acc, f) => acc + f.totalPrice, 0);
  const totalInstallmentCollected = installmentFiles.reduce((acc, f) => {
    return acc + f.installments.reduce((sum, i) => sum + (i.amountPaid || 0), 0);
  }, 0);
  const totalCashDealValue = cashFiles.reduce((acc, f) => acc + f.totalCashPrice, 0);
  const totalCashCollected = cashFiles.reduce((acc, f) => acc + f.tokenOrBayanaPaid, 0);

  const grandTotalValue = totalInstallmentBookingsValue + totalCashDealValue;
  const grandTotalCollected = totalInstallmentCollected + totalCashCollected;

  // Appointments today
  const todayStr = new Date().toISOString().split('T')[0];
  const todayAppointments = appointments.filter((a) => a.slotDate === todayStr || a.status === 'Scheduled');

  // Category counts
  const categoryCounts: Record<InstallmentCategory, number> = {
    Wapda: installmentFiles.filter((f) => f.category === 'Wapda').length,
    Mapco: installmentFiles.filter((f) => f.category === 'Mapco').length,
    Govt: installmentFiles.filter((f) => f.category === 'Govt').length,
    'General Public': installmentFiles.filter((f) => f.category === 'General Public').length,
  };

  return (
    <div className="space-y-6">
      {/* Top Welcome / WECHS Multan Phase III Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-emerald-950 to-slate-950 border border-emerald-800/40 p-6 sm:p-8 text-white shadow-xl">
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                WECHS Multan Phase III
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                Transfer &amp; Mutation Directorate
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Hostinger MySQL Ready
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white font-serif">
              Transfer Module &amp; Slot Scheduling System
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Automated transfer appointment slots across <strong>6 Officer Accounts (Counters A to F)</strong> with instant SMS notifications to Buyer &amp; Seller. Complete verification, auto-fill seller records, biometric thumb impressions, and printable transfer deeds.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <button
              onClick={onScheduleSlot}
              className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-extrabold text-xs shadow-lg shadow-emerald-950/60 transition"
            >
              <Calendar className="w-4 h-4" />
              Schedule Transfer Slot
            </button>

            {canAddFiles && (
              <button
                onClick={onNewInstallmentFile}
                className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs border border-slate-700 shadow-md transition"
              >
                <Plus className="w-4 h-4 text-emerald-400" />
                Add File
              </button>
            )}

            <button
              onClick={onNavigateToDeploymentHub}
              className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-950/40 transition"
            >
              <Server className="w-4 h-4" />
              Hostinger Hub
            </button>
          </div>
        </div>

        {/* Glow */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
      </div>

      {/* Primary Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Scheduled Slots */}
        <div 
          onClick={onNavigateToAppointments}
          className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Transfer Slots Today
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">
              {todayAppointments.length} Active Slots
            </h3>
            <p className="mt-1 text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <span>{appointments.length} total scheduled slots</span>
            </p>
          </div>
        </div>

        {/* Metric 2: Auto SMS Dispatched */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
              SMS Notifications Sent
            </span>
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-teal-800 tracking-tight">
              {smsCount} Delivered
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Auto-sent to Buyer &amp; Seller mobiles
            </p>
          </div>
        </div>

        {/* Metric 3: Executed Deeds */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">
              Executed Transfer Deeds
            </span>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <FileCheck2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-indigo-900 tracking-tight">
              {transferApplications.length} Deeds
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Biometric thumb impressions recorded
            </p>
          </div>
        </div>

        {/* Metric 4: Total Portfolio Value */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Files Registered
            </span>
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">
              {installmentFiles.length + cashFiles.length} Files
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {formatPKR(grandTotalValue)} portfolio value
            </p>
          </div>
        </div>
      </div>

      {/* 6 Transfer Officer Desks Status Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-emerald-600" />
              <h3 className="text-base font-extrabold text-slate-900">
                WECHS Transfer Officers Counter Allocation (6 Desks)
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              Real-time load distribution across Accounts 1 to 6
            </p>
          </div>
          <button
            onClick={onNavigateToAppointments}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            Manage Slots Queue <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {OFFICER_ACCOUNTS.map((acc) => {
            const accAppointments = appointments.filter((a) => a.accountId === acc.id);
            const activeSlot = accAppointments.find((a) => a.status === 'Scheduled');

            return (
              <div
                key={acc.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition flex flex-col justify-between space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-black bg-slate-900 text-white font-mono">
                    {acc.accountNumber}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {accAppointments.length} Booked
                  </span>
                </div>

                <div>
                  <div className="font-extrabold text-sm text-slate-900">{acc.officerName}</div>
                  <div className="text-[11px] text-emerald-800 font-semibold">{acc.counterName}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{acc.officerDesignation} • {acc.roomNo}</div>
                </div>

                <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-xs">
                  {activeSlot ? (
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-400 block">Next Slot:</span>
                      <strong className="text-slate-800 text-[11px] truncate block">
                        {activeSlot.slotTime} ({activeSlot.buyerName.split(' ')[0]})
                      </strong>
                    </div>
                  ) : (
                    <span className="text-slate-400 text-[11px]">No pending queue</span>
                  )}

                  {activeSlot && (
                    <button
                      onClick={() => onStartTransferApplication(activeSlot)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] shadow-2xs transition"
                    >
                      Start Transfer
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Today's Queue & Action Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Active Transfer Slots Queue (Today)
            </h3>
            <p className="text-xs text-slate-500">
              Parties arriving at their designated Transfer Officer counter
            </p>
          </div>
          <button
            onClick={onScheduleSlot}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Book New Slot</span>
          </button>
        </div>

        {todayAppointments.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-sm">
            No transfer slots scheduled for today. Click "Book New Slot" to schedule a time slot with SMS confirmation.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Token #</th>
                  <th className="py-3 px-4">Time Slot</th>
                  <th className="py-3 px-4">Counter Desk</th>
                  <th className="py-3 px-4">Buyer Particulars</th>
                  <th className="py-3 px-4">Seller Particulars</th>
                  <th className="py-3 px-4">SMS Status</th>
                  <th className="py-3 px-4 text-right">Counter Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {todayAppointments.slice(0, 6).map((apt) => (
                  <tr key={apt.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {apt.tokenNumber}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-emerald-800">
                      {apt.slotTime}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{apt.accountName.split('(')[0]}</div>
                      <div className="text-[10px] text-slate-400">{apt.officerName}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{apt.buyerName}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{apt.buyerPhone}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{apt.sellerName}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{apt.sellerPhone}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Delivered
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => onStartTransferApplication(apt)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition"
                      >
                        <FileCheck2 className="w-3.5 h-3.5" />
                        <span>Start Transfer</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Two File Categories Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Installment Files Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Installment Files (WECHS)</h3>
                  <p className="text-xs text-slate-500">Wapda, Mapco, Govt, General Public • Sizes A20 to D5</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                {installmentFiles.length} Files
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {(['Wapda', 'Mapco', 'Govt', 'General Public'] as InstallmentCategory[]).map((cat) => (
                <div key={cat} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[11px] font-semibold text-slate-600 block truncate">{cat}</span>
                  <span className="text-lg font-black text-slate-900">{categoryCounts[cat]}</span>
                  <span className="text-[10px] text-slate-400 block">files</span>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100 text-xs flex items-center justify-between">
              <span className="font-semibold text-emerald-950">Sizes Configured:</span>
              <span className="font-mono text-emerald-800 font-bold">A20 (20 Marla), B10 (10M), C7 (7M), D5 (5M)</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Total Booking: <strong>{formatPKR(totalInstallmentBookingsValue)}</strong>
            </span>
            <button
              onClick={() => onSelectInstallmentFile(installmentFiles[0])}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
            >
              Browse Files <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Cash Files Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
                  <Banknote className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Cash Files (Mozajat Land)</h3>
                  <p className="text-xs text-slate-500">Khanewal Road, Mattital Road, Bosan Road Mozajat</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200">
                {cashFiles.length} Files
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="font-bold text-slate-800 text-[11px]">Khanewal Road</div>
                <div className="text-[10px] text-slate-500">Mauza Durana / Alamgir</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="font-bold text-slate-800 text-[11px]">Mattital Road</div>
                <div className="text-[10px] text-slate-500">Mauza Mattital Sector</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="font-bold text-slate-800 text-[11px]">Bosan Road</div>
                <div className="text-[10px] text-slate-500">Mauza Bosan / BZU zone</div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-teal-50/50 border border-teal-100 text-xs flex items-center justify-between">
              <span className="font-semibold text-teal-950">Total Cash Value:</span>
              <span className="font-mono text-teal-900 font-bold">{formatPKR(totalCashDealValue)}</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Recovered Cash: <strong>{formatPKR(totalCashCollected)}</strong>
            </span>
            <button
              onClick={() => onSelectCashFile(cashFiles[0])}
              className="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1"
            >
              Browse Cash Files <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
