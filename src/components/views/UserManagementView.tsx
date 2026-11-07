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
  X,
  Trash2,
  Power,
  KeyRound,
  AlertCircle
} from 'lucide-react';
import { SystemUser, UserSession, UserRole } from '../../types';
import { 
  getSystemUsers, 
  createSystemUser, 
  updateSystemUser, 
  toggleSystemUserStatus, 
  deleteSystemUser 
} from '../../services/authService';

interface UserManagementViewProps {
  currentUser: UserSession;
  onSwitchUser?: (user: UserSession) => void;
}

export const UserManagementView: React.FC<UserManagementViewProps> = ({
  currentUser,
}) => {
  const [users, setUsers] = useState<SystemUser[]>(getSystemUsers());
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'active' | 'inactive'>('ALL');
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Form state for editing
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editDesignation, setEditDesignation] = useState('');
  const [editRoomNo, setEditRoomNo] = useState('');
  const [editPassword, setEditPassword] = useState('');

  // Form state for adding new user
  const [newUsername, setNewUsername] = useState('');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('transfer_officer');
  const [newAccountId, setNewAccountId] = useState('account1');
  const [newPhone, setNewPhone] = useState('0300-1234567');
  const [newRoomNo, setNewRoomNo] = useState('Room 101');
  const [newDesignation, setNewDesignation] = useState('Transfer Officer Counter');
  const [newPassword, setNewPassword] = useState('Officer@123');

  const isSuperAdmin = currentUser.role === 'super_admin';

  if (!isSuperAdmin) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-8 text-center max-w-xl mx-auto space-y-4 shadow-sm my-10">
        <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 mx-auto flex items-center justify-center">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-black text-[#293241]">Access Restricted</h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          User &amp; Officer Account Management is restricted to <strong>Super Admin</strong> only. Admins and Transfer Officers cannot view or modify system credentials.
        </p>
      </div>
    );
  }

  const handleOpenEdit = (user: SystemUser) => {
    setEditingUser(user);
    setEditName(user.name);
    setEditEmail(user.email);
    setEditPhone(user.phone);
    setEditDesignation(user.designation || '');
    setEditRoomNo(user.roomNo || '');
    setEditPassword(user.passwordHash);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    const res = updateSystemUser(currentUser.role, editingUser.id, {
      name: editName,
      email: editEmail,
      phone: editPhone,
      designation: editDesignation,
      roomNo: editRoomNo,
      passwordHash: editPassword,
    });

    if (res.success) {
      setUsers(getSystemUsers());
      setIsEditModalOpen(false);
      setEditingUser(null);
      showMessage('User details updated successfully.');
    } else {
      alert(res.error || 'Failed to update user.');
    }
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createSystemUser(currentUser.role, {
      username: newUsername.trim(),
      name: newName.trim(),
      email: newEmail.trim(),
      role: newRole,
      accountId: newRole === 'transfer_officer' ? newAccountId : undefined,
      accountLabel: newRole === 'transfer_officer' ? `Account ${newAccountId.replace('account', '')}` : undefined,
      phone: newPhone.trim(),
      roomNo: newRoomNo.trim(),
      designation: newDesignation.trim(),
      passwordHash: newPassword.trim(),
      status: 'active',
    });

    if (res.success) {
      setUsers(getSystemUsers());
      setIsAddModalOpen(false);
      showMessage(`User ${newUsername} created successfully.`);
      // Reset form
      setNewUsername('');
      setNewName('');
      setNewEmail('');
    } else {
      alert(res.error || 'Failed to create user account.');
    }
  };

  const handleToggleStatus = (user: SystemUser) => {
    const res = toggleSystemUserStatus(currentUser.role, user.id);
    if (res.success) {
      setUsers(getSystemUsers());
      showMessage(`Status for ${user.name} changed to ${res.newStatus}.`);
    } else {
      alert(res.error || 'Failed to change status.');
    }
  };

  const handleDelete = (user: SystemUser) => {
    if (confirm(`Are you sure you want to delete user account "${user.username}" (${user.name})?`)) {
      const res = deleteSystemUser(currentUser.role, user.id);
      if (res.success) {
        setUsers(getSystemUsers());
        showMessage(`User ${user.username} deleted.`);
      } else {
        alert(res.error || 'Failed to delete user.');
      }
    }
  };

  const showMessage = (msg: string) => {
    setActionMessage(msg);
    setTimeout(() => setActionMessage(null), 4000);
  };

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'ALL' || u.status === statusFilter;
    return matchesRole && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-[#98c1d9]/60 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-[#293241] text-[#e0fbfc]">
              Super Admin Authorization
            </span>
            <span className="text-xs text-[#3d5a80] font-medium">• Access Management</span>
          </div>
          <h2 className="text-xl font-black text-[#293241] tracking-tight mt-1">
            User Accounts &amp; Counter Desks Management
          </h2>
          <p className="text-xs text-[#3d5a80] mt-0.5">
            Manage credentials, activate/deactivate accounts, assign desk counters, and audit user permissions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ee6c4d] hover:bg-[#e05837] text-white font-bold text-xs shadow-md shadow-[#ee6c4d]/25 transition"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add New User</span>
          </button>
        </div>
      </div>

      {/* Success Notification */}
      {actionMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5 shadow-2xs animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-bold">{actionMessage}</span>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#293241]">Role Filter:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as any)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-[#293241] bg-white"
          >
            <option value="ALL">All Roles ({users.length})</option>
            <option value="super_admin">Super Admin</option>
            <option value="admin">Admin</option>
            <option value="transfer_officer">Transfer Officers (6 Desks)</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#293241]">Status Filter:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-[#293241] bg-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive / Suspended</option>
          </select>
        </div>
      </div>

      {/* Users List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredUsers.map((user) => {
          const isPrimary = user.id === 'usr-super-admin';
          return (
            <div
              key={user.id}
              className={`rounded-2xl p-5 border transition flex flex-col justify-between space-y-4 shadow-xs ${
                user.status === 'active'
                  ? 'bg-white border-slate-200 hover:border-[#3d5a80]'
                  : 'bg-slate-50 border-red-200 opacity-80'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center font-black text-sm shrink-0 shadow-sm ${
                        user.role === 'super_admin'
                          ? 'bg-[#293241] text-[#e0fbfc]'
                          : user.role === 'admin'
                          ? 'bg-[#3d5a80] text-white'
                          : 'bg-[#e0fbfc] text-[#293241] border border-[#98c1d9]'
                      }`}
                    >
                      {user.role === 'super_admin' ? 'SA' : user.role === 'admin' ? 'AD' : 'TO'}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-[#293241] truncate max-w-[180px]">
                        {user.name}
                      </h3>
                      <div className="text-[11px] text-slate-500 font-mono">
                        @{user.username}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      user.status === 'active'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-red-100 text-red-800 border border-red-200'
                    }`}
                  >
                    {user.status}
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Assigned Role:</span>
                    <span className="font-bold text-[#293241] capitalize">
                      {user.role.replace('_', ' ')}
                    </span>
                  </div>
                  {user.accountLabel && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Counter Desk:</span>
                      <span className="font-bold text-[#3d5a80]">{user.accountLabel}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Email:</span>
                    <span className="font-mono text-[11px] truncate">{user.email}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Phone:</span>
                    <span className="font-mono text-[11px]">{user.phone}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Workstation:</span>
                    <span>{user.roomNo || 'Main Office'}</span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <button
                  onClick={() => handleOpenEdit(user)}
                  className="inline-flex items-center gap-1 text-[#3d5a80] hover:text-[#293241] font-bold"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Edit Details</span>
                </button>

                {!isPrimary && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleStatus(user)}
                      className={`p-1.5 rounded-lg border text-[11px] font-bold transition ${
                        user.status === 'active'
                          ? 'border-amber-300 text-amber-700 hover:bg-amber-50'
                          : 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                      }`}
                      title={user.status === 'active' ? 'Suspend Account' : 'Activate Account'}
                    >
                      <Power className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleDelete(user)}
                      className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition"
                      title="Delete User"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit User Modal */}
      {isEditModalOpen && editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 bg-[#293241] text-white flex items-center justify-between">
              <div>
                <h3 className="font-black text-sm">Edit User: {editingUser.name}</h3>
                <p className="text-[11px] text-[#98c1d9]">Username: @{editingUser.username}</p>
              </div>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-[#293241] mb-1">Full Official Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-[#293241] mb-1">Official Email</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-[#293241] mb-1">Phone Number</label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-[#293241] mb-1">Designation &amp; Room</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={editDesignation}
                    onChange={(e) => setEditDesignation(e.target.value)}
                    placeholder="Designation"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                  <input
                    type="text"
                    value={editRoomNo}
                    onChange={(e) => setEditRoomNo(e.target.value)}
                    placeholder="Room/Counter"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#293241] mb-1">Update Password</label>
                <input
                  type="text"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  required
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#3d5a80] hover:bg-[#293241] text-white font-bold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 bg-[#293241] text-white flex items-center justify-between">
              <div>
                <h3 className="font-black text-sm">Add New User Account</h3>
                <p className="text-[11px] text-[#98c1d9]">Provision credentials with role-based access</p>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-[#293241] mb-1">Username *</label>
                  <input
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="e.g. officer7"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#293241] mb-1">Role *</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold"
                  >
                    <option value="transfer_officer">Transfer Officer</option>
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#293241] mb-1">Full Official Name *</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Malik Kamran"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-[#293241] mb-1">Official Email *</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="officer@wechs.multan.pk"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  required
                />
              </div>

              {newRole === 'transfer_officer' && (
                <div>
                  <label className="block font-bold text-[#293241] mb-1">Allocated Counter</label>
                  <select
                    value={newAccountId}
                    onChange={(e) => setNewAccountId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  >
                    <option value="account1">Account 1 (Counter A - Desk 1)</option>
                    <option value="account2">Account 2 (Counter B - Desk 2)</option>
                    <option value="account3">Account 3 (Counter C - Desk 3)</option>
                    <option value="account4">Account 4 (Counter D - Desk 4)</option>
                    <option value="account5">Account 5 (Counter E - Desk 5)</option>
                    <option value="account6">Account 6 (Counter F - Desk 6)</option>
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-[#293241] mb-1">Initial Password *</label>
                  <input
                    type="text"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#293241] mb-1">Phone</label>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#ee6c4d] hover:bg-[#e05837] text-white font-black shadow-md shadow-[#ee6c4d]/25"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
