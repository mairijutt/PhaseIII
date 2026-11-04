import React, { useState } from 'react';
import { 
  Users, 
  UserCheck, 
  ShieldCheck, 
  UserCog, 
  Plus, 
  Edit, 
  CheckCircle2, 
  Phone, 
  Mail, 
  Building2, 
  Lock,
  ArrowRight,
  X
} from 'lucide-react';
import { TransferOfficerAccount, UserSession } from '../../types';
import { OFFICER_ACCOUNTS } from '../../data/initialData';

interface UserManagementViewProps {
  currentUser: UserSession;
  onSwitchUser: (user: UserSession) => void;
}

export const UserManagementView: React.FC<UserManagementViewProps> = ({
  currentUser,
  onSwitchUser,
}) => {
  const [accounts, setAccounts] = useState<TransferOfficerAccount[]>(OFFICER_ACCOUNTS);
  const [editingAccount, setEditingAccount] = useState<TransferOfficerAccount | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Edit form state
  const [officerName, setOfficerName] = useState('');
  const [officerDesignation, setOfficerDesignation] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [roomNo, setRoomNo] = useState('');
  const [status, setStatus] = useState<'Active' | 'On Leave' | 'Busy'>('Active');

  const handleOpenEdit = (acc: TransferOfficerAccount) => {
    setEditingAccount(acc);
    setOfficerName(acc.officerName);
    setOfficerDesignation(acc.officerDesignation);
    setPhone(acc.phone);
    setEmail(acc.email);
    setRoomNo(acc.roomNo);
    setStatus(acc.status);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAccount) return;

    const updated = accounts.map((a) =>
      a.id === editingAccount.id
        ? {
            ...a,
            officerName,
            officerDesignation,
            phone,
            email,
            roomNo,
            status,
          }
        : a
    );

    setAccounts(updated);
    setIsEditModalOpen(false);
    setEditingAccount(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">
              WECHS Multan Phase III - User &amp; Officer Accounts Management
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              {accounts.length + 2} System Accounts
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Manage Super Admin, Admin, and the <strong>6 Transfer Officer Accounts (Account 1 to Account 6)</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Current Active Session:</span>
          <span className="px-3 py-1 rounded-xl text-xs font-bold bg-emerald-600 text-white shadow-2xs">
            {currentUser.name}
          </span>
        </div>
      </div>

      {/* Primary Role Accounts Cards (Super Admin & Admin) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Super Admin Card */}
        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white rounded-2xl p-5 border border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center font-bold text-white shadow-md">
                SA
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-sm text-white">Super Admin Account</h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Full Authority
                  </span>
                </div>
                <div className="text-xs text-slate-400">Director General / Society Management</div>
              </div>
            </div>
            {currentUser.role === 'super_admin' && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px] flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Logged In
              </span>
            )}
          </div>

          <div className="text-xs text-slate-300 space-y-1 bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
            <div className="flex justify-between">
              <span className="text-slate-400">Assigned User:</span>
              <strong className="text-white">Chaudhary Umair</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Permissions:</span>
              <span className="text-emerald-400 font-medium">Add File, All 6 Counter Scheduling, Settings</span>
            </div>
          </div>

          {currentUser.role !== 'super_admin' && (
            <button
              onClick={() =>
                onSwitchUser({
                  id: 'user-super-admin',
                  name: 'Chaudhary Umair (Director General)',
                  role: 'super_admin',
                  accountLabel: 'Super Admin Access',
                })
              }
              className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition flex items-center justify-center gap-1.5"
            >
              <UserCheck className="w-4 h-4" />
              Switch to Super Admin
            </button>
          )}
        </div>

        {/* Admin Card */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-sm">
                AD
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-sm text-slate-900">Admin Account</h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-200">
                    Administrator
                  </span>
                </div>
                <div className="text-xs text-slate-500">Assistant Registrar / Operations Manager</div>
              </div>
            </div>
            {currentUser.role === 'admin' && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Logged In
              </span>
            )}
          </div>

          <div className="text-xs text-slate-600 space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
            <div className="flex justify-between">
              <span className="text-slate-400">Designation:</span>
              <strong className="text-slate-800">Assistant Registrar Cooperative Societies</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Permissions:</span>
              <span className="text-teal-700 font-medium">Add File, Choose Any of 6 Accounts</span>
            </div>
          </div>

          {currentUser.role !== 'admin' && (
            <button
              onClick={() =>
                onSwitchUser({
                  id: 'user-admin',
                  name: 'Assistant Registrar Cooperative',
                  role: 'admin',
                  accountLabel: 'Admin Access',
                })
              }
              className="w-full py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs transition flex items-center justify-center gap-1.5"
            >
              <UserCheck className="w-4 h-4" />
              Switch to Admin
            </button>
          )}
        </div>
      </div>

      {/* The 6 Transfer Officer Accounts Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              The 6 Transfer Officer Accounts (Account 1 to Account 6)
            </h3>
            <p className="text-xs text-slate-500">
              When a transfer officer logs into his account, transfer slot scheduling is automatically allocated to his desk
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Account ID</th>
                <th className="py-3 px-4">Counter &amp; Desk</th>
                <th className="py-3 px-4">Officer Name &amp; Designation</th>
                <th className="py-3 px-4">Contact Phone &amp; Email</th>
                <th className="py-3 px-4">Room Location</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {accounts.map((acc) => {
                const isCurrent =
                  currentUser.role === 'transfer_officer' && currentUser.accountId === acc.id;

                return (
                  <tr key={acc.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-800">
                        {acc.accountNumber}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-slate-900">{acc.counterName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{acc.accountKey}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{acc.officerName}</div>
                      <div className="text-[10px] text-emerald-800 font-semibold">{acc.officerDesignation}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-mono text-slate-800 font-medium flex items-center gap-1">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {acc.phone}
                      </div>
                      <div className="text-[10px] text-slate-500 flex items-center gap-1">
                        <Mail className="w-3 h-3 text-slate-400" />
                        {acc.email}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-medium text-slate-700">
                      {acc.roomNo}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        acc.status === 'Active'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {acc.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(acc)}
                          className="p-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 transition"
                          title="Edit Officer Details"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() =>
                            onSwitchUser({
                              id: `user-${acc.id}`,
                              name: `${acc.officerName} (${acc.accountNumber})`,
                              role: 'transfer_officer',
                              accountId: acc.id,
                              accountLabel: `${acc.accountNumber} (${acc.counterName})`,
                            })
                          }
                          disabled={isCurrent}
                          className={`px-3 py-1.5 rounded-lg font-bold text-xs transition flex items-center gap-1 ${
                            isCurrent
                              ? 'bg-emerald-100 text-emerald-800 cursor-default'
                              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-2xs'
                          }`}
                        >
                          {isCurrent ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Active
                            </>
                          ) : (
                            <>
                              <UserCheck className="w-3.5 h-3.5" />
                              Operate Desk
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Officer Account Modal */}
      {isEditModalOpen && editingAccount && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <h3 className="font-bold text-sm text-white">
                Edit {editingAccount.accountNumber} ({editingAccount.counterName})
              </h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Officer Name</label>
                <input
                  type="text"
                  value={officerName}
                  onChange={(e) => setOfficerName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Designation</label>
                <input
                  type="text"
                  value={officerDesignation}
                  onChange={(e) => setOfficerDesignation(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Room No</label>
                  <input
                    type="text"
                    value={roomNo}
                    onChange={(e) => setRoomNo(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Official Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Operational Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="Active">Active on Counter</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Busy">Busy / Closed</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  Save Officer Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
