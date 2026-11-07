import React, { useState } from 'react';
import { 
  MessageSquare, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Send, 
  Settings as SettingsIcon, 
  Phone, 
  User, 
  Calendar,
  RotateCw,
  ArrowRight
} from 'lucide-react';
import { SMSLog, UserSession } from '../../types';
import { sendSMSNotification, getSMSGatewayConfig } from '../../services/smsService';

interface SMSLogsViewProps {
  logs: SMSLog[];
  currentUser?: UserSession;
  onRefreshLogs?: () => void;
  onNavigateToSettings?: () => void;
}

export const SMSLogsView: React.FC<SMSLogsViewProps> = ({
  logs,
  currentUser,
  onRefreshLogs,
  onNavigateToSettings,
}) => {
  const isOfficer = currentUser?.role === 'transfer_officer';
  const [searchTerm, setSearchTerm] = useState('');
  const [recipientFilter, setRecipientFilter] = useState<'ALL' | 'Buyer' | 'Seller'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Delivered' | 'Pending' | 'Failed'>('ALL');

  // Quick test sender
  const [showTestSender, setShowTestSender] = useState(false);
  const [testMobile, setTestMobile] = useState('+923001234567');
  const [testType, setTestType] = useState<'Buyer' | 'Seller'>('Buyer');
  const [testName, setTestName] = useState('Chaudhary Tariq');
  const [testMessage, setTestMessage] = useState('WECHS Multan Phase III: Transfer slot confirmed for Counter A.');
  const [isSending, setIsSending] = useState(false);
  const [sendResult, setSendResult] = useState<string | null>(null);

  const config = getSMSGatewayConfig();

  const filteredLogs = logs.filter((log) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      log.recipientName.toLowerCase().includes(q) ||
      log.recipientPhone.toLowerCase().includes(q) ||
      log.message.toLowerCase().includes(q) ||
      log.gateway.toLowerCase().includes(q);

    const matchesRecipient =
      recipientFilter === 'ALL' || log.recipientType === recipientFilter;

    const matchesStatus =
      statusFilter === 'ALL' || log.status === statusFilter;

    return matchesSearch && matchesRecipient && matchesStatus;
  });

  const deliveredCount = logs.filter((l) => l.status === 'Delivered').length;
  const buyerCount = logs.filter((l) => l.recipientType === 'Buyer').length;
  const sellerCount = logs.filter((l) => l.recipientType === 'Seller').length;

  const handleSendTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testMobile) return;
    setIsSending(true);
    setSendResult(null);

    const res = await sendSMSNotification({
      recipientType: testType,
      recipientName: testName,
      recipientPhone: testMobile,
      message: testMessage,
    });

    setIsSending(false);
    if (res.success) {
      setSendResult('Test SMS sent successfully and recorded in audit logs!');
      if (onRefreshLogs) onRefreshLogs();
      setTimeout(() => setSendResult(null), 4000);
    } else {
      setSendResult(`Failed to send: ${res.error || 'Unknown error'}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-md shadow-teal-950/20">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-teal-100 text-teal-800 border border-teal-200">
                  {isOfficer ? 'Allocated Counter' : 'Automated Gateway'}
                </span>
                <span className="text-xs text-slate-500 font-medium">WECHS Multan Phase III</span>
              </div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight mt-0.5">
                {isOfficer ? 'Allocated SMS Delivered Logs' : 'SMS Dispatch Logs & Audit Trail'}
              </h1>
              {isOfficer && (
                <p className="text-xs text-[#3d5a80] mt-0.5">
                  Showing SMS delivery records specifically allocated to your transfer counter desk.
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isOfficer && (
              <button
                onClick={() => setShowTestSender(!showTestSender)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{showTestSender ? 'Hide Test Dispatch' : 'Send Test SMS'}</span>
              </button>
            )}
            {!isOfficer && onNavigateToSettings && (
              <button
                onClick={onNavigateToSettings}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition"
                title="Configure SMS Gateway in Settings"
              >
                <SettingsIcon className="w-3.5 h-3.5 text-slate-600" />
                <span>Gateway Settings</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-100 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Total Messages
            </span>
            <span className="text-xl font-black text-slate-900 mt-0.5 block">{logs.length}</span>
            <span className="text-[10px] text-slate-500">All dispatched SMS</span>
          </div>

          <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-200/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 block">
              Delivered Rate
            </span>
            <span className="text-xl font-black text-teal-900 mt-0.5 block">
              {logs.length > 0 ? `${Math.round((deliveredCount / logs.length) * 100)}%` : '100%'}
            </span>
            <span className="text-[10px] text-teal-700 font-semibold">{deliveredCount} delivered</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Buyer Confirmations
            </span>
            <span className="text-xl font-black text-slate-900 mt-0.5 block">{buyerCount}</span>
            <span className="text-[10px] text-slate-500">Sent to buyer mobiles</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Seller Confirmations
            </span>
            <span className="text-xl font-black text-slate-900 mt-0.5 block">{sellerCount}</span>
            <span className="text-[10px] text-slate-500">Sent to seller mobiles</span>
          </div>
        </div>
      </div>

      {/* Test SMS Dispatcher Dropdown */}
      {showTestSender && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Live Test SMS Dispatcher
              </h3>
              <p className="text-xs text-slate-500">
                Current Gateway Mode: <strong>{config.gatewayProvider}</strong> (Sender Masking: <strong>{config.senderId}</strong>)
              </p>
            </div>
            <button
              onClick={() => setShowTestSender(false)}
              className="text-xs text-slate-400 hover:text-slate-600 font-bold"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleSendTest} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Recipient Type
              </label>
              <select
                value={testType}
                onChange={(e) => setTestType(e.target.value as any)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-900"
              >
                <option value="Buyer">Buyer</option>
                <option value="Seller">Seller</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Recipient Name
              </label>
              <input
                type="text"
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-900"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Mobile Number
              </label>
              <input
                type="text"
                value={testMobile}
                onChange={(e) => setTestMobile(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono font-medium text-slate-900"
                placeholder="+923001234567"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                SMS Content
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={testMessage}
                  onChange={(e) => setTestMessage(e.target.value)}
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-900"
                />
                <button
                  type="submit"
                  disabled={isSending}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-xs transition disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSending ? 'Sending...' : 'Dispatch'}</span>
                </button>
              </div>
            </div>
          </form>

          {sendResult && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{sendResult}</span>
            </div>
          )}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by recipient name, phone, or message body..."
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Recipient Filter */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
              {(['ALL', 'Buyer', 'Seller'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRecipientFilter(r)}
                  className={`px-2.5 py-1 rounded-lg font-bold transition text-[11px] ${
                    recipientFilter === r
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {r === 'ALL' ? 'All Roles' : r}
                </button>
              ))}
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
              {(['ALL', 'Delivered', 'Pending'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-2.5 py-1 rounded-lg font-bold transition text-[11px] ${
                    statusFilter === s
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {s === 'ALL' ? 'All Status' : s}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-bold text-sm text-slate-700">No SMS Logs Found</p>
            <p className="text-xs text-slate-500 mt-1">
              Messages automatically log here whenever a transfer slot is scheduled.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Date &amp; Time</th>
                  <th className="py-3 px-4">Party Role</th>
                  <th className="py-3 px-4">Recipient Name</th>
                  <th className="py-3 px-4">Mobile Number</th>
                  <th className="py-3 px-4 max-w-md">Message Sent</th>
                  <th className="py-3 px-4">Gateway</th>
                  <th className="py-3 px-4 text-right">Delivery Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLogs.map((log) => {
                  const dateStr = log.sentAt ? new Date(log.sentAt).toLocaleString() : 'Recent';
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4 text-[11px] text-slate-500 whitespace-nowrap font-mono">
                        {dateStr}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.recipientType === 'Buyer'
                              ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {log.recipientType}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                        {log.recipientName}
                      </td>
                      <td className="py-3 px-4 font-mono font-medium text-slate-700 whitespace-nowrap">
                        {log.recipientPhone}
                      </td>
                      <td className="py-3 px-4 text-slate-600 text-[11px] leading-relaxed max-w-sm">
                        {log.message}
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-[10px] whitespace-nowrap">
                        {log.gateway}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                          <CheckCircle2 className="w-3 h-3 text-teal-600" />
                          <span>{log.status}</span>
                        </span>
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
