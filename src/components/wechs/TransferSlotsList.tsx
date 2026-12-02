import React, { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  Search, 
  Plus, 
  UserCheck, 
  MessageSquare, 
  ArrowRight, 
  CheckCircle2, 
  Building2, 
  Phone,
  FileCheck2,
  Filter,
  Send,
  Pencil
} from 'lucide-react';
import { TransferSlotAppointment, UserSession, TransferApplication } from '../../types';
import { OFFICER_ACCOUNTS } from '../../data/initialData';
import { sendTransferSlotSMS } from '../../services/smsService';

interface TransferSlotsListProps {
  appointments: TransferSlotAppointment[];
  transferApplications?: TransferApplication[];
  currentUser: UserSession;
  initialAccountFilter?: string;
  onScheduleNewSlot: () => void;
  onEditSlot?: (appointment: TransferSlotAppointment) => void;
  onStartTransferApplication: (appointment: TransferSlotAppointment) => void;
  onViewApplication: (appId: string) => void;
}

export const TransferSlotsList: React.FC<TransferSlotsListProps> = ({
  appointments,
  transferApplications = [],
  currentUser,
  initialAccountFilter = 'ALL',
  onScheduleNewSlot,
  onEditSlot,
  onStartTransferApplication,
  onViewApplication,
}) => {
  const isAdminUser = currentUser.role === 'admin' || currentUser.role === 'super_admin';
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAccountFilter, setSelectedAccountFilter] = useState<string>(initialAccountFilter);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('ALL');
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>('ALL');
  const [resendingId, setResendingId] = useState<string | null>(null);

  React.useEffect(() => {
    setSelectedAccountFilter(initialAccountFilter || 'ALL');
  }, [initialAccountFilter]);

  const todayStr = new Date().toISOString().split('T')[0];

  const filteredAppointments = appointments.filter((apt) => {
    const term = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !term ||
      apt.tokenNumber.toLowerCase().includes(term) ||
      apt.buyerName.toLowerCase().includes(term) ||
      apt.buyerPhone.toLowerCase().includes(term) ||
      (apt.buyerCnic && apt.buyerCnic.toLowerCase().includes(term)) ||
      (apt.buyerFatherOrHusband && apt.buyerFatherOrHusband.toLowerCase().includes(term)) ||
      (apt.buyerAddress && apt.buyerAddress.toLowerCase().includes(term)) ||
      apt.sellerName.toLowerCase().includes(term) ||
      apt.sellerPhone.toLowerCase().includes(term) ||
      (apt.sellerCnic && apt.sellerCnic.toLowerCase().includes(term)) ||
      (apt.sellerFatherOrHusband && apt.sellerFatherOrHusband.toLowerCase().includes(term)) ||
      (apt.sellerAddress && apt.sellerAddress.toLowerCase().includes(term)) ||
      (apt.fileNoHint && apt.fileNoHint.toLowerCase().includes(term));

    const matchesAccount =
      selectedAccountFilter === 'ALL' || apt.accountId === selectedAccountFilter;

    const matchesStatus =
      selectedStatusFilter === 'ALL' || apt.status === selectedStatusFilter;

    const matchesDate =
      selectedDateFilter === 'ALL' ||
      (selectedDateFilter === 'TODAY' && apt.slotDate === todayStr) ||
      (selectedDateFilter !== 'ALL' && selectedDateFilter !== 'TODAY' && apt.slotDate === selectedDateFilter);

    return matchesSearch && matchesAccount && matchesStatus && matchesDate;
  });

  const handleResendSMS = async (apt: TransferSlotAppointment) => {
    setResendingId(apt.id);
    try {
      await sendTransferSlotSMS(apt);
      alert(`SMS successfully re-sent to Buyer (${apt.buyerPhone}) and Seller (${apt.sellerPhone})!`);
    } catch (err) {
      alert('Error sending SMS.');
    } finally {
      setResendingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">
              WECHS Multan Phase III - Transfer Appointment Slots
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              {appointments.length} Total Slots
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {currentUser.role === 'transfer_officer'
              ? 'Scheduled transfer slots allocated by Admin to your counter with automated SMS dispatch.'
              : 'Scheduled transfer slots with automated SMS notifications to Buyer and Seller.'}
          </p>
        </div>

        <button
          onClick={onScheduleNewSlot}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ee6c4d] hover:bg-[#e05837] text-white text-xs font-black shadow-md shadow-[#ee6c4d]/25 transition"
        >
          <Plus className="w-4 h-4 text-white" />
          Schedule Transfer Slot
        </button>
      </div>

      {/* Counter Load Cards across 6 Accounts (Super Admin & Admin only) */}
      {currentUser.role !== 'transfer_officer' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-xs font-black uppercase tracking-wider text-[#293241]">
            Daily Counter Loads (6 Transfer Officer Desks)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {OFFICER_ACCOUNTS.map((acc) => {
              const countForAcc = appointments.filter(
                (a) => a.accountId === acc.id && a.status === 'Scheduled'
              ).length;
              const isSelected = selectedAccountFilter === acc.id;

              return (
                <button
                  key={acc.id}
                  onClick={() =>
                    setSelectedAccountFilter(isSelected ? 'ALL' : acc.id)
                  }
                  className={`p-3 rounded-xl border text-left transition ${
                    isSelected
                      ? 'bg-[#e0fbfc] border-[#3d5a80] text-[#293241] ring-2 ring-[#3d5a80]/30 shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-[#e0fbfc]/20'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span>{acc.accountNumber}</span>
                    <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-800 flex items-center justify-center text-[10px]">
                      {countForAcc}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-slate-900 truncate mt-1">
                    {acc.counterName.split('-')[0]}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate">{acc.officerName}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Buyer/Seller Name, Phone, CNIC, File #, or Token #..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {currentUser.role === 'transfer_officer' ? (
              <div className="px-3 py-2 text-xs rounded-lg border border-[#98c1d9] bg-[#e0fbfc] font-bold text-[#293241] flex items-center gap-1.5 shadow-2xs">
                <UserCheck className="w-3.5 h-3.5 text-[#3d5a80]" />
                <span>
                  {(() => {
                    const acc = OFFICER_ACCOUNTS.find((a) => a.id === currentUser.accountId) || OFFICER_ACCOUNTS[0];
                    return `${acc.accountNumber} (${acc.counterName})`;
                  })()}
                </span>
              </div>
            ) : (
              <select
                value={selectedAccountFilter}
                onChange={(e) => setSelectedAccountFilter(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-medium text-slate-700"
              >
                <option value="ALL">All 6 Accounts</option>
                {OFFICER_ACCOUNTS.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.accountNumber} ({acc.counterName})
                  </option>
                ))}
              </select>
            )}

            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-medium text-slate-700"
            >
              <option value="ALL">All Statuses</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Arrived / In Counter">Arrived / In Counter</option>
              <option value="Pending Manager">Saved (Pending Manager)</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {filteredAppointments.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-700">No scheduled transfer slots found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Schedule a new transfer slot for Buyer and Seller. Automated SMS will be sent to both numbers immediately.
            </p>
            <button
              onClick={onScheduleNewSlot}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-sm hover:bg-emerald-500"
            >
              <Plus className="w-4 h-4" />
              Schedule Transfer Slot
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Token #</th>
                  <th className="py-3 px-4">Date &amp; Time Slot</th>
                  <th className="py-3 px-4">Assigned Counter Account</th>
                  <th className="py-3 px-4">Buyer Particulars</th>
                  <th className="py-3 px-4">Seller Particulars</th>
                  <th className="py-3 px-4">Auto SMS</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Counter Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAppointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-black text-slate-900">{apt.tokenNumber}</div>
                      {apt.fileNoHint && (
                        <div className="text-[10px] text-emerald-700 font-mono font-bold">
                          {apt.fileNoHint}
                        </div>
                      )}
                      {(apt.fileCategoryHint || apt.installmentCategoryHint || apt.cashSiteHint) && (
                        <div className="text-[10px] text-slate-500">
                          {apt.fileCategoryHint}
                          {apt.installmentCategoryHint ? ` • ${apt.installmentCategoryHint}` : ''}
                          {apt.installmentPlotSizeHint ? ` (${apt.installmentPlotSizeHint})` : ''}
                          {apt.cashSiteHint ? ` • ${apt.cashSiteHint}` : ''}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{apt.slotDate}</div>
                      <div className="text-[11px] text-emerald-800 font-semibold flex items-center gap-1">
                        <Clock className="w-3 h-3 text-emerald-600" />
                        {apt.slotTime}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{apt.accountName}</div>
                      <div className="text-[10px] text-slate-500">{apt.officerName}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{apt.buyerName}</div>
                      {apt.buyerFatherOrHusband && (
                        <div className="text-[11px] text-slate-500">{apt.buyerFatherOrHusband}</div>
                      )}
                      <div className="text-[11px] text-slate-600 font-mono flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {apt.buyerPhone}
                      </div>
                      {apt.buyerCnic && (
                        <div className="text-[11px] text-slate-600 font-mono">
                          CNIC: {apt.buyerCnic}
                        </div>
                      )}
                      {apt.buyerAddress && (
                        <div className="text-[10px] text-slate-500 max-w-[200px] truncate" title={apt.buyerAddress}>
                          {apt.buyerAddress}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{apt.sellerName}</div>
                      {apt.sellerFatherOrHusband && (
                        <div className="text-[11px] text-slate-500">{apt.sellerFatherOrHusband}</div>
                      )}
                      <div className="text-[11px] text-slate-600 font-mono flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {apt.sellerPhone}
                      </div>
                      {apt.sellerCnic && (
                        <div className="text-[11px] text-slate-600 font-mono">
                          CNIC: {apt.sellerCnic}
                        </div>
                      )}
                      {apt.sellerAddress && (
                        <div className="text-[10px] text-slate-500 max-w-[200px] truncate" title={apt.sellerAddress}>
                          {apt.sellerAddress}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3" />
                          Sent
                        </span>
                        {currentUser.role !== 'transfer_officer' &&
                          currentUser.role !== 'transfer_manager' && (
                            <button
                              onClick={() => handleResendSMS(apt)}
                              disabled={resendingId === apt.id}
                              className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-emerald-700 transition"
                              title="Resend SMS to both numbers"
                            >
                              <Send className="w-3 h-3" />
                            </button>
                          )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        apt.status === 'Completed'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : apt.status === 'Pending Manager'
                          ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                          : apt.status === 'Arrived / In Counter'
                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                          : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}>
                        {apt.status === 'Pending Manager' ? 'Saved (Pending Manager)' : apt.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {(() => {
                        const linkedAppId =
                          apt.transferApplicationId ||
                          transferApplications.find((a) => a.appointmentId === apt.id)?.id;
                        if (apt.status === 'Pending Manager' && linkedAppId) {
                          return (
                            <button
                              onClick={() => onViewApplication(linkedAppId)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-bold text-xs transition"
                              title="View Saved Transfer Deed"
                            >
                              <FileCheck2 className="w-3.5 h-3.5 text-[#3d5a80]" />
                              <span>View File</span>
                            </button>
                          );
                        }
                        if (apt.status === 'Completed' && linkedAppId) {
                          return (
                            <button
                              onClick={() => onViewApplication(linkedAppId)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs transition"
                              title="View Completed Transfer Deed"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>View File</span>
                            </button>
                          );
                        }
                        if (apt.status !== 'Completed') {
                          const canEditThisSlot =
                            isAdminUser &&
                            apt.status === 'Scheduled' &&
                            !linkedAppId &&
                            Boolean(onEditSlot);
                          return (
                            <div className="inline-flex items-center gap-1.5 justify-end flex-wrap">
                              {canEditThisSlot && onEditSlot && (
                                <button
                                  type="button"
                                  onClick={() => onEditSlot(apt)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-xs transition"
                                  title="Edit Scheduled Slot (Admin Only, Before Transfer Starts)"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>Edit</span>
                                </button>
                              )}
                              <button
                                onClick={() => onStartTransferApplication(apt)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#3d5a80] hover:bg-[#293241] text-white font-bold text-xs shadow-xs transition"
                              >
                                <FileCheck2 className="w-3.5 h-3.5 text-[#e0fbfc]" />
                                <span>Start Transfer</span>
                              </button>
                            </div>
                          );
                        }
                        return <span className="text-slate-400 text-[11px] font-medium">Transferred</span>;
                      })()}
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
