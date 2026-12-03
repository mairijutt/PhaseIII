import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit, 
  CheckCircle2, 
  Lock,
  X,
  Trash2,
  Power,
  Globe,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Copy,
  Network
} from 'lucide-react';
import { SystemUser, UserSession, UserRole } from '../../types';
import { 
  getSystemUsers, 
  createSystemUser, 
  updateSystemUser, 
  updateUserAllowedIps,
  toggleSystemUserStatus, 
  deleteSystemUser,
  requiresIpCheck
} from '../../services/authService';
import { 
  detectClientIp, 
  isIpAllowed, 
  isValidIpOrPattern, 
  parseIpListInput 
} from '../../services/ipService';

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

  // Dedicated IP Management modal state
  const [ipTargetUser, setIpTargetUser] = useState<SystemUser | null>(null);
  const [isIpModalOpen, setIsIpModalOpen] = useState(false);
  const [modalIps, setModalIps] = useState<string[]>([]);
  const [modalIpRestriction, setModalIpRestriction] = useState<boolean>(true);
  const [newIpInput, setNewIpInput] = useState('');
  const [ipModalError, setIpModalError] = useState<string | null>(null);

  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'active' | 'inactive'>('ALL');
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [userToDelete, setUserToDelete] = useState<SystemUser | null>(null);

  // Detected Super Admin workstation IP
  const [currentIp, setCurrentIp] = useState<string | null>(null);
  const [isDetectingIp, setIsDetectingIp] = useState(true);

  // Form state for editing
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editDesignation, setEditDesignation] = useState('');
  const [editRoomNo, setEditRoomNo] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editAllowedIpsText, setEditAllowedIpsText] = useState('');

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
  const [newAllowedIpsText, setNewAllowedIpsText] = useState('');

  const isSuperAdmin = currentUser.role === 'super_admin';

  const refreshDetectedIp = async (force = false) => {
    setIsDetectingIp(true);
    const res = await detectClientIp(force);
    setCurrentIp(res.ip);
    setIsDetectingIp(false);
  };

  useEffect(() => {
    refreshDetectedIp(false);
  }, []);

  if (!isSuperAdmin) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-8 text-center max-w-xl mx-auto space-y-4 shadow-sm my-10">
        <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 mx-auto flex items-center justify-center">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-black text-[#293241]">Access Restricted</h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          User, IP Access &amp; Officer Account Management is restricted to <strong>Super Admin</strong> only. Admins and Transfer Officers cannot view or modify system credentials or allowed IP addresses.
        </p>
      </div>
    );
  }

  const showMessage = (msg: string) => {
    setActionError(null);
    setActionMessage(msg);
    setTimeout(() => setActionMessage(null), 4500);
  };

  const showError = (err: string) => {
    setActionMessage(null);
    setActionError(err);
    setTimeout(() => setActionError(null), 5000);
  };

  const handleOpenEdit = (user: SystemUser) => {
    setEditingUser(user);
    setEditName(user.name);
    setEditEmail(user.email);
    setEditPhone(user.phone);
    setEditDesignation(user.designation || '');
    setEditRoomNo(user.roomNo || '');
    setEditPassword(user.passwordHash);
    setEditAllowedIpsText((user.allowedIps || []).join(', '));
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    const parsedIps = parseIpListInput(editAllowedIpsText);
    for (const ip of parsedIps) {
      if (!isValidIpOrPattern(ip)) {
        showError(`Invalid IP format: "${ip}". Use IPv4 (e.g. 203.99.180.12), CIDR (203.99.180.0/24), wildcard (203.99.180.*), or IPv6.`);
        return;
      }
    }

    const res = updateSystemUser(currentUser.role, editingUser.id, {
      name: editName,
      email: editEmail,
      phone: editPhone,
      designation: editDesignation,
      roomNo: editRoomNo,
      passwordHash: editPassword,
      allowedIps: parsedIps,
    });

    if (res.success) {
      setUsers(getSystemUsers());
      setIsEditModalOpen(false);
      setEditingUser(null);
      showMessage(`Updated details & IP access rules for ${editName}.`);
    } else {
      showError(res.error || 'Failed to update user.');
    }
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    const isSuper = newRole === 'super_admin';
    const isManager = newRole === 'transfer_manager';
    const parsedIps = isSuper ? [] : parseIpListInput(newAllowedIpsText);
    for (const ip of parsedIps) {
      if (!isValidIpOrPattern(ip)) {
        showError(`Invalid IP address format: "${ip}".`);
        return;
      }
    }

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
      allowedIps: parsedIps,
      ipRestrictionEnabled: !isSuper && (!isManager || parsedIps.length > 0),
      status: 'active',
    });

    if (res.success) {
      setUsers(getSystemUsers());
      setIsAddModalOpen(false);
      showMessage(`User @${newUsername} created with ${parsedIps.length} allowed IP(s).`);
      setNewUsername('');
      setNewName('');
      setNewEmail('');
      setNewAllowedIpsText('');
    } else {
      showError(res.error || 'Failed to create user account.');
    }
  };

  const handleOpenIpModal = (user: SystemUser) => {
    setIpTargetUser(user);
    setModalIps([...(user.allowedIps || [])]);
    setModalIpRestriction(requiresIpCheck(user));
    setNewIpInput('');
    setIpModalError(null);
    setIsIpModalOpen(true);
  };

  const handleAddIpToModal = () => {
    setIpModalError(null);
    const parsed = parseIpListInput(newIpInput);
    if (parsed.length === 0) {
      setIpModalError('Enter an IP address (e.g. 203.99.180.12 or 192.168.10.*).');
      return;
    }

    for (const ip of parsed) {
      if (!isValidIpOrPattern(ip)) {
        setIpModalError(
          `Invalid IP format: "${ip}". Supported: IPv4 (203.99.180.12), CIDR (203.99.180.0/24), Wildcard (203.99.180.*), or IPv6.`
        );
        return;
      }
    }

    const merged = Array.from(new Set([...modalIps, ...parsed]));
    setModalIps(merged);
    setNewIpInput('');
  };

  const handleAddCurrentIpToModal = () => {
    if (!currentIp) {
      setIpModalError('Workstation IP not detected yet. Click Refresh IP first.');
      return;
    }
    setIpModalError(null);
    setModalIps(Array.from(new Set([...modalIps, currentIp])));
  };

  const handleRemoveIpFromModal = (ipToRemove: string) => {
    setModalIps(modalIps.filter((ip) => ip !== ipToRemove));
  };

  const handleSaveIpModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ipTargetUser) return;

    // Also include any unadded valid text sitting in newIpInput
    let finalIps = [...modalIps];
    if (newIpInput.trim()) {
      const pending = parseIpListInput(newIpInput);
      for (const ip of pending) {
        if (!isValidIpOrPattern(ip)) {
          setIpModalError(`Invalid IP format: "${ip}".`);
          return;
        }
      }
      finalIps = Array.from(new Set([...finalIps, ...pending]));
    }

    const res = updateUserAllowedIps(
      currentUser.role,
      ipTargetUser.id,
      finalIps,
      modalIpRestriction
    );

    if (res.success) {
      setUsers(getSystemUsers());
      setIsIpModalOpen(false);
      setIpTargetUser(null);
      showMessage(`Updated IP access list for @${ipTargetUser.username} (${finalIps.length} IP${finalIps.length === 1 ? '' : 's'} allowed).`);
    } else {
      setIpModalError(res.error || 'Failed to update IP rules.');
    }
  };

  const handleQuickAllowCurrentIp = (user: SystemUser) => {
    if (!currentIp) {
      showError('Workstation IP is still detecting or unavailable. Click Refresh IP first.');
      return;
    }
    const existing = user.allowedIps || [];
    if (existing.includes(currentIp)) return;

    const res = updateUserAllowedIps(
      currentUser.role,
      user.id,
      [...existing, currentIp],
      user.role === 'super_admin' ? user.ipRestrictionEnabled : true
    );
    if (res.success) {
      setUsers(getSystemUsers());
      showMessage(`Added IP ${currentIp} to @${user.username}.`);
    } else {
      showError(res.error || 'Failed to assign IP.');
    }
  };

  const handleToggleStatus = (user: SystemUser) => {
    const res = toggleSystemUserStatus(currentUser.role, user.id);
    if (res.success) {
      setUsers(getSystemUsers());
      showMessage(`Status for ${user.name} changed to ${res.newStatus}.`);
    } else {
      showError(res.error || 'Failed to change status.');
    }
  };

  const handleDelete = (user: SystemUser) => {
    setActionError(null);
    setUserToDelete(user);
  };

  const confirmDeleteUser = () => {
    if (!userToDelete) return;
    const target = userToDelete;
    const res = deleteSystemUser(currentUser.role, target.id);
    setUserToDelete(null);
    if (res.success) {
      setUsers(getSystemUsers());
      showMessage(`User account "${target.username}" (${target.name}) has been deleted.`);
    } else {
      showError(res.error || 'Failed to delete user.');
    }
  };

  const handleCopyCurrentIp = () => {
    if (!currentIp) return;
    navigator.clipboard?.writeText(currentIp);
    showMessage(`Copied your current IP (${currentIp}) to clipboard.`);
  };

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'ALL' || u.status === statusFilter;
    return matchesRole && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-[#98c1d9]/60 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-[#293241] text-[#e0fbfc]">
              Super Admin Authorization
            </span>
            <span className="text-xs text-[#3d5a80] font-medium">• IP-Based Access Control</span>
          </div>
          <h2 className="text-xl font-black text-[#293241] tracking-tight mt-1">
            User Accounts, Counter Desks &amp; IP Whitelist
          </h2>
          <p className="text-xs text-[#3d5a80] mt-0.5">
            Super Admin can access from any IP address. Admin and all Transfer Officer accounts are strictly IP-based — assign allowed IP addresses against each account so they can only log in from their authorized terminal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Current Workstation IP Pill */}
          <div className="px-3.5 py-2 rounded-xl bg-[#e0fbfc]/60 border border-[#98c1d9] flex items-center gap-2.5 text-xs">
            <Globe className="w-4 h-4 text-[#3d5a80] shrink-0" />
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block leading-none">
                Your Current IP
              </span>
              <span className="font-mono font-black text-[#293241]">
                {isDetectingIp ? 'Detecting...' : currentIp || 'Unavailable'}
              </span>
            </div>
            {currentIp && (
              <button
                type="button"
                onClick={handleCopyCurrentIp}
                className="p-1 rounded-md hover:bg-white text-[#3d5a80] transition"
                title="Copy Current IP"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => refreshDetectedIp(true)}
              disabled={isDetectingIp}
              className="p-1 rounded-md hover:bg-white text-[#3d5a80] transition"
              title="Refresh Workstation IP"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isDetectingIp ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ee6c4d] hover:bg-[#e05837] text-white font-bold text-xs shadow-md shadow-[#ee6c4d]/25 transition"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add New User</span>
          </button>
        </div>
      </div>

      {/* Success & Error Notifications */}
      {actionMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5 shadow-2xs animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-bold">{actionMessage}</span>
        </div>
      )}

      {actionError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center justify-between gap-2.5 shadow-2xs animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
            <span className="font-bold">{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-red-500 hover:text-red-700"
          >
            <X className="w-4 h-4" />
          </button>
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
            <option value="transfer_manager">Transfer Manager</option>
            <option value="transfer_officer">Transfer Officers (2 Desks)</option>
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
          const ipRestricted = requiresIpCheck(user);
          const allowedIps = user.allowedIps || [];
          const currentIpAuthorized = currentIp ? isIpAllowed(currentIp, allowedIps) : false;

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
                          : user.role === 'transfer_manager'
                          ? 'bg-[#ee6c4d] text-white'
                          : 'bg-[#e0fbfc] text-[#293241] border border-[#98c1d9]'
                      }`}
                    >
                      {user.role === 'super_admin'
                        ? 'SA'
                        : user.role === 'admin'
                        ? 'AD'
                        : user.role === 'transfer_manager'
                        ? 'TM'
                        : 'TO'}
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

                {/* IP Access Control Section on User Card */}
                <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#293241] flex items-center gap-1">
                      <Network className="w-3 h-3 text-[#3d5a80]" />
                      <span>IP Access Policy</span>
                    </span>
                    {ipRestricted ? (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          allowedIps.length > 0
                            ? 'bg-[#e0fbfc] text-[#3d5a80] border border-[#98c1d9]'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}
                      >
                        <Lock className="w-2.5 h-2.5" />
                        <span>IP-Based</span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Any IP Allowed
                      </span>
                    )}
                  </div>

                  {!ipRestricted ? (
                    <div className="space-y-1.5">
                      <div className="text-[11px] flex items-center gap-1.5 text-emerald-700 font-medium">
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                        <span>
                          {user.role === 'super_admin'
                            ? 'Super Admin can access the system from any IP address.'
                            : 'Unrestricted IP access (can be locked to specific IPs anytime).'}
                        </span>
                      </div>
                      {user.role === 'transfer_manager' && (
                        <button
                          type="button"
                          onClick={() => handleOpenIpModal(user)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#3d5a80] hover:bg-[#293241] text-white text-[10px] font-bold transition"
                        >
                          <Globe className="w-3 h-3" />
                          <span>Configure IP Lock</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      {allowedIps.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {allowedIps.map((ip) => {
                            const isMine = currentIp === ip;
                            return (
                              <span
                                key={ip}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[10px] font-bold border ${
                                  isMine
                                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                    : 'bg-white text-[#293241] border-slate-300'
                                }`}
                              >
                                <span>{ip}</span>
                                {isMine && <span className="text-[9px] font-sans">(You)</span>}
                              </span>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-[11px] flex items-center gap-1.5 text-amber-700 font-semibold">
                          <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                          <span>No IP assigned — login blocked until IP added</span>
                        </div>
                      )}

                      <div className="pt-1 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenIpModal(user)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#3d5a80] hover:bg-[#293241] text-white text-[10px] font-bold transition"
                        >
                          <Globe className="w-3 h-3" />
                          <span>Manage IPs ({allowedIps.length})</span>
                        </button>

                        {currentIp && !currentIpAuthorized && (
                          <button
                            type="button"
                            onClick={() => handleQuickAllowCurrentIp(user)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-[#e0fbfc] border border-[#98c1d9] text-[#3d5a80] text-[10px] font-bold transition"
                            title={`Add ${currentIp} to allowed IPs`}
                          >
                            <Plus className="w-3 h-3" />
                            <span>Allow My IP</span>
                          </button>
                        )}
                      </div>
                    </>
                  )}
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

                {!isPrimary && user.id !== currentUser.id && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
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
                      type="button"
                      onClick={() => handleDelete(user)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50/70 text-red-700 hover:bg-red-100 hover:border-red-300 text-[11px] font-bold transition"
                      title="Delete User"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Manage Authorized IP Addresses Modal */}
      {isIpModalOpen && ipTargetUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 bg-[#293241] text-white flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#ee6c4d]" />
                  <h3 className="font-black text-sm">Authorized IP Addresses</h3>
                </div>
                <p className="text-[11px] text-[#98c1d9] mt-0.5">
                  {ipTargetUser.name} (@{ipTargetUser.username}) •{' '}
                  <span className="capitalize">{ipTargetUser.role.replace('_', ' ')}</span>
                </p>
              </div>
              <button
                onClick={() => setIsIpModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveIpModal} className="p-5 space-y-4 text-xs">
              {/* Policy Banner */}
              {ipTargetUser.role === 'super_admin' || ipTargetUser.role === 'transfer_manager' ? (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-[#293241]">
                      Enforce IP Restriction for this{' '}
                      {ipTargetUser.role === 'super_admin' ? 'Super Admin' : 'Transfer Manager'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Leave disabled to allow login from any IP address, or enable to lock to the IPs below.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={modalIpRestriction}
                    onChange={(e) => setModalIpRestriction(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#3d5a80]"
                  />
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-[#e0fbfc]/60 border border-[#98c1d9] text-[#293241] flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-[#3d5a80] shrink-0 mt-0.5" />
                  <div className="text-[11px] leading-relaxed">
                    <strong>Mandatory IP-Based Account:</strong> This {ipTargetUser.role.replace('_', ' ')} account can <strong>only</strong> log in when accessing from one of the authorized IP addresses below.
                  </div>
                </div>
              )}

              {/* Add New IP Input */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-[#293241]">Add IP Address / Pattern</label>
                  {currentIp && (
                    <button
                      type="button"
                      onClick={handleAddCurrentIpToModal}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#e0fbfc] hover:bg-[#98c1d9]/40 text-[#293241] border border-[#98c1d9] text-[10px] font-black transition"
                    >
                      <Plus className="w-3 h-3 text-[#3d5a80]" />
                      <span>Add My Current IP ({currentIp})</span>
                    </button>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newIpInput}
                    onChange={(e) => {
                      setNewIpInput(e.target.value);
                      setIpModalError(null);
                    }}
                    placeholder="e.g. 203.99.180.12 or 192.168.10.* or 10.0.0.0/24"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 font-mono text-xs focus:outline-hidden focus:ring-2 focus:ring-[#3d5a80]/30 focus:border-[#3d5a80]"
                  />
                  <button
                    type="button"
                    onClick={handleAddIpToModal}
                    className="px-3.5 py-2 rounded-lg bg-[#3d5a80] hover:bg-[#293241] text-white font-bold shrink-0 transition"
                  >
                    Add IP
                  </button>
                </div>
                <p className="text-[10px] text-slate-400">
                  Supports exact IPv4, IPv6, subnet CIDR (e.g. 192.168.10.0/24), or wildcard (e.g. 192.168.10.*). Separate multiple IPs with commas.
                </p>
              </div>

              {ipModalError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[11px] font-semibold">
                  {ipModalError}
                </div>
              )}

              {/* Assigned IPs List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#293241]">
                  <span>Assigned IP Addresses ({modalIps.length})</span>
                  {modalIps.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setModalIps([])}
                      className="text-red-600 hover:underline font-semibold text-[10px]"
                    >
                      Clear All
                    </button>
                  )}
                </div>

                {modalIps.length === 0 ? (
                  <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center text-[11px] text-slate-500">
                    {modalIpRestriction
                      ? 'No IP addresses assigned yet. Login will be blocked until at least one IP is added.'
                      : 'No IP restrictions set.'}
                  </div>
                ) : (
                  <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                    {modalIps.map((ip) => (
                      <div
                        key={ip}
                        className="flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 bg-slate-50"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          <span className="font-mono font-bold text-[#293241]">{ip}</span>
                          {currentIp === ip && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold">
                              Current Workstation
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveIpFromModal(ip)}
                          className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                          title="Remove IP"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsIpModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#ee6c4d] hover:bg-[#e05837] text-white font-black shadow-md shadow-[#ee6c4d]/25"
                >
                  Save Allowed IPs
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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

              {editingUser.role === 'super_admin' ? (
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Super Admin accounts have unrestricted access from any IP address.</span>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-[#293241]">Allowed IP Address(es)</label>
                    {currentIp && (
                      <button
                        type="button"
                        onClick={() => {
                          const existing = parseIpListInput(editAllowedIpsText);
                          setEditAllowedIpsText(Array.from(new Set([...existing, currentIp])).join(', '));
                        }}
                        className="text-[10px] font-bold text-[#3d5a80] hover:underline"
                      >
                        + Use Current IP ({currentIp})
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={editAllowedIpsText}
                    onChange={(e) => setEditAllowedIpsText(e.target.value)}
                    placeholder="e.g. 203.99.180.12, 192.168.10.*"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Comma-separated IPv4, CIDR, wildcard, or IPv6 addresses.
                  </p>
                </div>
              )}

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
                <p className="text-[11px] text-[#98c1d9]">Provision credentials with role &amp; IP-based access</p>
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
                    <option value="transfer_manager">Transfer Manager</option>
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
                  </select>
                </div>
              )}

              {newRole === 'super_admin' ? (
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Super Admin accounts can access the system from any IP address.</span>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-[#293241]">
                      Authorized IP Address(es) (Required to Log In)
                    </label>
                    {currentIp && (
                      <button
                        type="button"
                        onClick={() => {
                          const existing = parseIpListInput(newAllowedIpsText);
                          setNewAllowedIpsText(Array.from(new Set([...existing, currentIp])).join(', '));
                        }}
                        className="text-[10px] font-bold text-[#3d5a80] hover:underline"
                      >
                        + Use Current IP ({currentIp})
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={newAllowedIpsText}
                    onChange={(e) => setNewAllowedIpsText(e.target.value)}
                    placeholder="e.g. 203.99.180.12, 192.168.10.*"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  />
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
      {/* Delete User Confirmation Modal */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-red-200 overflow-hidden">
            <div className="px-5 py-4 bg-red-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trash2 className="w-4 h-4" />
                <h3 className="font-black text-sm">Delete User Account</h3>
              </div>
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                className="text-red-100 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <p className="text-slate-700 leading-relaxed">
                Are you sure you want to permanently delete this user account? This action removes their login access and IP whitelist entry.
              </p>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-black text-sm text-[#293241]">{userToDelete.name}</div>
                <div className="font-mono text-[11px] text-slate-600">@{userToDelete.username}</div>
                <div className="text-[11px] text-[#3d5a80] font-semibold capitalize">
                  {userToDelete.role.replace('_', ' ')}
                  {userToDelete.accountLabel ? ` • ${userToDelete.accountLabel}` : ''}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setUserToDelete(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteUser}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black shadow-md shadow-red-600/25 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Confirm Delete</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
