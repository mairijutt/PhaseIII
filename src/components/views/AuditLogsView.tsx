import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Search, 
  Filter, 
  Calendar, 
  User, 
  Download, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle,
  FileText,
  Clock,
  Layers,
  Activity
} from 'lucide-react';
import { AuditLog, UserRole, UserSession } from '../../types';
import { getAuditLogs, clearAuditLogs } from '../../services/auditService';

interface AuditLogsViewProps {
  currentUser: UserSession;
}

export const AuditLogsView: React.FC<AuditLogsViewProps> = ({ currentUser }) => {
  const [logs, setLogs] = useState<AuditLog[]>(getAuditLogs());
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [actionFilter, setActionFilter] = useState<string>('ALL');

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.targetId && log.targetId.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.ipAddress && log.ipAddress.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesRole = roleFilter === 'ALL' || log.userRole === roleFilter;
    const matchesAction = actionFilter === 'ALL' || log.action === actionFilter;

    return matchesSearch && matchesRole && matchesAction;
  });

  const handleClear = () => {
    if (currentUser.role !== 'super_admin') {
      alert('Only Super Admin is authorized to purge audit trail records.');
      return;
    }
    if (confirm('Are you sure you want to clear all audit logs? This action is permanent and recorded.')) {
      clearAuditLogs(currentUser.role);
      setLogs([]);
    }
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Timestamp', 'User Name', 'Role', 'Action', 'Target Type', 'Target ID', 'Details', 'Workstation IP'];
    const rows = filteredLogs.map((l) => [
      l.id,
      l.timestamp,
      `"${l.userName}"`,
      l.userRole,
      l.action,
      l.targetType,
      l.targetId || 'N/A',
      `"${l.details.replace(/"/g, '""')}"`,
      `"${l.ipAddress || 'Terminal'}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `WECHS_Multan_Phase3_AuditLogs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'LOGIN':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'LOGOUT':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'FAILED_LOGIN':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'EXECUTE_TRANSFER':
        return 'bg-[#ee6c4d]/20 text-[#ee6c4d] border-[#ee6c4d]/40';
      case 'SCHEDULE_SLOT':
        return 'bg-[#e0fbfc] text-[#293241] border-[#98c1d9]';
      case 'CREATE_FILE':
      case 'CREATE_USER':
        return 'bg-[#3d5a80]/20 text-[#3d5a80] border-[#3d5a80]/40';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-[#98c1d9]/60 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-[#293241] text-[#e0fbfc]">
              Super Admin Control
            </span>
            <span className="text-xs text-[#3d5a80] font-medium">• Security Audit History</span>
          </div>
          <h2 className="text-xl font-black text-[#293241] tracking-tight mt-1">
            System Audit &amp; Activity Log
          </h2>
          <p className="text-xs text-[#3d5a80] mt-0.5">
            Full tamper-evident audit record of logins, transfers, slot scheduling, master file changes, and account actions.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#98c1d9] bg-white hover:bg-[#e0fbfc]/30 text-[#293241] font-bold text-xs shadow-xs transition"
          >
            <Download className="w-3.5 h-3.5 text-[#3d5a80]" />
            <span>Export CSV</span>
          </button>
          {currentUser.role === 'super_admin' && (
            <button
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600 font-bold text-xs transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Purge Logs</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search user name, action, IP, target ID, or activity details..."
              className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 text-xs text-[#293241] focus:outline-hidden focus:ring-2 focus:ring-[#3d5a80]/30 focus:border-[#3d5a80]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#293241] bg-white"
            >
              <option value="ALL">All Roles</option>
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="transfer_officer">Transfer Officers</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#293241] bg-white"
            >
              <option value="ALL">All Activity Types</option>
              <option value="LOGIN">Logins</option>
              <option value="LOGOUT">Logouts</option>
              <option value="FAILED_LOGIN">Failed Logins</option>
              <option value="SCHEDULE_SLOT">Slot Bookings</option>
              <option value="EXECUTE_TRANSFER">Transfer Deeds</option>
              <option value="CREATE_FILE">File Creations</option>
              <option value="CREATE_USER">User Management</option>
            </select>
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#3d5a80]" />
            <span className="text-xs font-black text-[#293241]">
              Audit Trail Entries ({filteredLogs.length})
            </span>
          </div>
          <span className="text-[11px] text-slate-500">Live Server Records</span>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            <ShieldCheck className="w-8 h-8 mx-auto text-slate-300 mb-2" />
            <p className="font-bold text-slate-700">No matching audit events found</p>
            <p className="text-[11px] mt-0.5">Try clearing filters or search query.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Operator</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Activity Particulars</th>
                  <th className="py-3 px-4">Terminal / IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#e0fbfc]/15 transition">
                    <td className="py-3 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#293241] whitespace-nowrap">
                      {log.userName}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {log.userRole === 'super_admin' ? 'Super Admin' : log.userRole === 'admin' ? 'Admin' : 'Officer'}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${getActionBadge(log.action)}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#293241] max-w-md">
                      <div className="font-medium text-xs">{log.details}</div>
                      {log.targetId && (
                        <span className="text-[10px] font-mono text-[#3d5a80] bg-[#e0fbfc] px-1.5 py-0.2 rounded border border-[#98c1d9]/60">
                          ID: {log.targetId}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                      {log.ipAddress || '192.168.10.X'}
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
