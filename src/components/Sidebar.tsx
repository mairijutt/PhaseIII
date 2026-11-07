import React, { useState } from 'react';
import { 
  Building2, 
  Calendar, 
  Layers, 
  ShieldCheck, 
  Users, 
  Settings as SettingsIcon, 
  Plus, 
  ChevronLeft, 
  ChevronDown, 
  CheckCircle2, 
  FileCheck2,
  Banknote,
  MessageSquare,
  LogOut,
  Activity
} from 'lucide-react';
import { ActiveTab, UserSession, InstallmentCategory, CashFileSite } from '../types';
import { OFFICER_ACCOUNTS } from '../data/initialData';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  currentUser: UserSession;
  onSwitchUser: (newUser: UserSession) => void;
  onLogout?: () => void;
  onAddNewFile?: () => void;
  onNewInstallmentFile?: () => void;
  onNewCashFile?: () => void;
  onScheduleSlot: () => void;
  onOpenQuickVerify: () => void;
  onOpenSMSLogs: () => void;
  onDownloadHostingerZip: () => void;
  appointmentCount: number;
  installmentCount: number;
  cashCount: number;
  transferCount: number;
  smsCount: number;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
  onSelectCategoryFilter?: (cat: InstallmentCategory) => void;
  onSelectSiteFilter?: (site: CashFileSite) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onSwitchUser,
  onLogout,
  onAddNewFile,
  onNewInstallmentFile,
  onNewCashFile,
  onScheduleSlot,
  onOpenQuickVerify,
  onOpenSMSLogs,
  onDownloadHostingerZip,
  appointmentCount,
  installmentCount,
  cashCount,
  transferCount,
  smsCount,
  isCollapsed,
  setIsCollapsed,
  isMobileOpen,
  setIsMobileOpen,
}) => {
  const [showUserSwitcher, setShowUserSwitcher] = useState(false);
  const [showFilesSubmenu, setShowFilesSubmenu] = useState(false);

  const canAddFiles = currentUser.role === 'super_admin' || currentUser.role === 'admin';
  const totalFilesCount = installmentCount + cashCount;

  const handleNavClick = (tab: ActiveTab) => {
    setActiveTab(tab);
    setIsMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/70 z-40 lg:hidden backdrop-blur-xs transition-opacity"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Left Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 bg-[#293241] text-slate-100 border-r border-[#3d5a80]/60 flex flex-col transition-all duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0 w-72' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'lg:w-20' : 'lg:w-72'}`}
      >
        {/* WECHS Multan Phase III Brand Header */}
        <div className="h-24 px-4 flex items-center justify-between border-b border-[#3d5a80]/60 bg-[#293241] shrink-0">
          <div
            className="flex items-center gap-3 cursor-pointer overflow-hidden"
            onClick={() => handleNavClick('dashboard')}
          >
            <div className="w-16 h-16 rounded-2xl bg-white p-1.5 shadow-md shrink-0 border-2 border-[#98c1d9] flex items-center justify-center overflow-hidden transition-transform hover:scale-105">
              <img
                src="/assets/aistudio/PHASE-III_logo_f401bc18.png"
                alt="W.E.C.H.S. Multan Phase-III Official Logo"
                className="w-full h-full object-contain"
              />
            </div>
            {!isCollapsed && (
              <div className="leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-sm tracking-tight text-white font-sans">
                    W.E.C.H.S.
                  </span>
                  <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#ee6c4d] text-white">
                    Phase III
                  </span>
                </div>
                <p className="text-[11px] text-[#98c1d9] font-medium truncate mt-0.5">
                  Multan Transfer Directorate
                </p>
              </div>
            )}
          </div>

          {/* Desktop Collapse Toggle */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex w-7 h-7 rounded-lg bg-[#3d5a80]/60 hover:bg-[#3d5a80] text-[#e0fbfc] hover:text-white items-center justify-center border border-[#98c1d9]/30 transition"
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            <ChevronLeft
              className={`w-4 h-4 transition-transform duration-200 ${
                isCollapsed ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        {/* Primary Action Button: Schedule Transfer Slot */}
        <div className="p-3 shrink-0">
          {!isCollapsed ? (
            <button
              onClick={() => {
                onScheduleSlot();
                setIsMobileOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 px-3.5 py-3 rounded-xl bg-[#ee6c4d] hover:bg-[#e05837] text-white font-extrabold text-xs shadow-md shadow-[#ee6c4d]/25 border border-[#ee6c4d]/50 transition group"
            >
              <Calendar className="w-4 h-4 text-white" />
              <span>Schedule Transfer Slot</span>
            </button>
          ) : (
            <button
              onClick={() => onScheduleSlot()}
              className="w-full h-11 rounded-xl bg-[#ee6c4d] hover:bg-[#e05837] text-white flex items-center justify-center shadow-md shadow-[#ee6c4d]/25 transition"
              title="Schedule Transfer Slot"
            >
              <Calendar className="w-5 h-5 text-white" />
            </button>
          )}
        </div>

        {/* Super Admin Navigation Menu */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1.5 scrollbar-thin scrollbar-thumb-[#3d5a80]">
          {!isCollapsed && (
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#98c1d9] mb-2 flex items-center justify-between">
              <span>Main Menu</span>
              <span className="text-[9px] px-2 py-0.5 rounded bg-[#3d5a80] text-[#e0fbfc] font-mono border border-[#98c1d9]/40">
                {currentUser.role === 'super_admin' ? 'Super Admin' : currentUser.role === 'admin' ? 'Admin' : 'Officer'}
              </span>
            </div>
          )}

          {/* 1. Dashboard - accessible to all */}
          <button
            onClick={() => handleNavClick('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs transition ${
              activeTab === 'dashboard'
                ? 'bg-[#3d5a80] text-white border border-[#98c1d9]/60 font-bold shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-[#3d5a80]/30'
            }`}
            title="Dashboard"
          >
            <Building2 className={`w-4 h-4 shrink-0 ${activeTab === 'dashboard' ? 'text-[#e0fbfc]' : 'text-[#98c1d9]'}`} />
            {!isCollapsed && <span className="truncate">Dashboard</span>}
          </button>

          {/* 2. Transfer Schedule - accessible to all */}
          <button
            onClick={() => handleNavClick('transfer-schedule')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-xs transition ${
              activeTab === 'transfer-schedule'
                ? 'bg-[#3d5a80] text-white border border-[#98c1d9]/60 font-bold shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-[#3d5a80]/30'
            }`}
            title="Transfer Schedule"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Calendar className={`w-4 h-4 shrink-0 ${activeTab === 'transfer-schedule' ? 'text-[#e0fbfc]' : 'text-[#98c1d9]'}`} />
              {!isCollapsed && <span className="truncate">Transfer Schedule</span>}
            </div>
            {!isCollapsed && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#e0fbfc]/20 text-[#e0fbfc] border border-[#98c1d9]/40">
                {appointmentCount}
              </span>
            )}
          </button>

          {/* 3. Files list - Super Admin & Admin only */}
          {(currentUser.role === 'super_admin' || currentUser.role === 'admin') && (
            <div>
              <div
                onClick={() => handleNavClick('files-list')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-xs transition cursor-pointer ${
                  activeTab === 'files-list'
                    ? 'bg-[#3d5a80] text-white border border-[#98c1d9]/60 font-bold shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-[#3d5a80]/30'
                }`}
                title="Files list"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Layers className={`w-4 h-4 shrink-0 ${activeTab === 'files-list' ? 'text-[#e0fbfc]' : 'text-[#98c1d9]'}`} />
                  {!isCollapsed && <span className="truncate">Files list</span>}
                </div>
                {!isCollapsed && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#202834] text-[#98c1d9] border border-[#3d5a80]">
                      {totalFilesCount}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowFilesSubmenu(!showFilesSubmenu);
                      }}
                      className="p-0.5 rounded hover:bg-[#3d5a80] text-[#98c1d9]"
                    >
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${
                          showFilesSubmenu ? '' : '-rotate-90'
                        }`}
                      />
                    </button>
                  </div>
                )}
              </div>

              {/* Quick sub-labels under Files list */}
              {!isCollapsed && showFilesSubmenu && (
                <div className="pl-9 pr-2 py-1 space-y-1 border-l border-[#3d5a80]/60 ml-5 text-[11px]">
                  <div className="text-slate-300 flex items-center justify-between py-0.5">
                    <span>• Installment (A20, B10, C7, D5)</span>
                    <span className="font-mono text-[10px] text-[#98c1d9]">{installmentCount}</span>
                  </div>
                  <div className="text-slate-300 flex items-center justify-between py-0.5">
                    <span>• Cash (Khanewal, Mattital, Bosan)</span>
                    <span className="font-mono text-[10px] text-[#98c1d9]">{cashCount}</span>
                  </div>
                  <div className="text-slate-300 flex items-center justify-between py-0.5">
                    <span>• Executed Transfer Deeds</span>
                    <span className="font-mono text-[10px] text-[#98c1d9]">{transferCount}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quick File Verify - Accessible to Super Admin & Admin only */}
          {currentUser.role !== 'transfer_officer' && (
            <button
              onClick={() => handleNavClick('quick-verify')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs transition ${
                activeTab === 'quick-verify'
                  ? 'bg-[#3d5a80] text-white border border-[#98c1d9]/60 font-bold shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-[#3d5a80]/30'
              }`}
              title="Quick File Verify"
            >
              <ShieldCheck className={`w-4 h-4 shrink-0 ${activeTab === 'quick-verify' ? 'text-[#e0fbfc]' : 'text-[#98c1d9]'}`} />
              {!isCollapsed && <span className="truncate">Quick File Verify</span>}
            </button>
          )}

          {/* 5. SMS Logs - accessible to all */}
          <button
            onClick={() => handleNavClick('sms-logs')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-xs transition ${
              activeTab === 'sms-logs'
                ? 'bg-[#3d5a80] text-white border border-[#98c1d9]/60 font-bold shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-[#3d5a80]/30'
            }`}
            title="SMS Logs"
          >
            <div className="flex items-center gap-3 min-w-0">
              <MessageSquare className={`w-4 h-4 shrink-0 ${activeTab === 'sms-logs' ? 'text-[#e0fbfc]' : 'text-[#98c1d9]'}`} />
              {!isCollapsed && <span className="truncate">SMS Logs</span>}
            </div>
            {!isCollapsed && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#e0fbfc]/20 text-[#e0fbfc] border border-[#98c1d9]/40">
                {smsCount} Sent
              </span>
            )}
          </button>

          {/* 6. User Management - Super Admin only */}
          {currentUser.role === 'super_admin' && (
            <button
              onClick={() => handleNavClick('user-management')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-xs transition ${
                activeTab === 'user-management'
                  ? 'bg-[#3d5a80] text-white border border-[#98c1d9]/60 font-bold shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-[#3d5a80]/30'
              }`}
              title="User Management"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Users className={`w-4 h-4 shrink-0 ${activeTab === 'user-management' ? 'text-[#e0fbfc]' : 'text-[#98c1d9]'}`} />
                {!isCollapsed && <span className="truncate">User Management</span>}
              </div>
              {!isCollapsed && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#202834] text-[#98c1d9] border border-[#3d5a80]">
                  6 Desks
                </span>
              )}
            </button>
          )}

          {/* 7. Audit Logs - Super Admin only */}
          {currentUser.role === 'super_admin' && (
            <button
              onClick={() => handleNavClick('audit-logs')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs transition ${
                activeTab === 'audit-logs'
                  ? 'bg-[#3d5a80] text-white border border-[#98c1d9]/60 font-bold shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-[#3d5a80]/30'
              }`}
              title="Audit Logs"
            >
              <Activity className={`w-4 h-4 shrink-0 ${activeTab === 'audit-logs' ? 'text-[#e0fbfc]' : 'text-[#98c1d9]'}`} />
              {!isCollapsed && <span className="truncate">Audit Logs</span>}
            </button>
          )}

          {/* 8. Settings - Super Admin only */}
          {currentUser.role === 'super_admin' && (
            <button
              onClick={() => handleNavClick('settings')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs transition ${
                activeTab === 'settings'
                  ? 'bg-[#3d5a80] text-white border border-[#98c1d9]/60 font-bold shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-[#3d5a80]/30'
            }`}
              title="Settings"
            >
              <SettingsIcon className={`w-4 h-4 shrink-0 ${activeTab === 'settings' ? 'text-[#e0fbfc]' : 'text-[#98c1d9]'}`} />
              {!isCollapsed && <span className="truncate">Settings</span>}
            </button>
          )}

          {/* Super Admin & Admin Quick File Add action */}
          {!isCollapsed && canAddFiles && onAddNewFile && (
            <div className="pt-4 mt-2 border-t border-[#3d5a80]/60 space-y-2">
              <button
                onClick={onAddNewFile}
                className="w-full py-2.5 px-3 rounded-xl bg-[#3d5a80] hover:bg-[#324b6d] border border-[#98c1d9]/40 text-[#e0fbfc] text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5 text-[#e0fbfc]" />
                <span>+ Add File</span>
              </button>
            </div>
          )}
        </div>

        {/* User Role & Account Switcher Footer */}
        <div className="p-3 border-t border-[#3d5a80]/60 bg-[#293241] shrink-0 relative">
          <div
            onClick={() => setShowUserSwitcher(!showUserSwitcher)}
            className="flex items-center justify-between p-2 rounded-xl bg-[#202834] hover:bg-[#1a212b] border border-[#3d5a80]/60 cursor-pointer transition"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#3d5a80] border border-[#98c1d9]/40 text-[#e0fbfc] flex items-center justify-center font-bold text-xs shrink-0 shadow-inner">
                {currentUser.role === 'super_admin' ? 'SA' : currentUser.role === 'admin' ? 'AD' : 'TO'}
              </div>
              {!isCollapsed && (
                <div className="min-w-0 leading-tight">
                  <div className="font-bold text-xs text-white truncate">
                    {currentUser.name.split('(')[0]}
                  </div>
                  <div className="text-[10px] text-[#98c1d9] font-semibold truncate flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ee6c4d]" />
                    {currentUser.accountLabel || currentUser.role}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Logout Button */}
          {onLogout && (
            <button
              onClick={onLogout}
              className={`w-full mt-2 flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 hover:text-white border border-rose-500/30 text-xs font-bold transition ${
                isCollapsed ? 'px-0 justify-center' : ''
              }`}
              title="Sign Out of Session"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              {!isCollapsed && <span>Sign Out</span>}
            </button>
          )}

          {/* Account & Role Switcher Popup */}
          {showUserSwitcher && !isCollapsed && (
            <div className="absolute bottom-full left-3 right-3 mb-2 bg-[#202834] border border-[#3d5a80] rounded-2xl shadow-2xl p-2 z-50 text-xs space-y-1">
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#98c1d9] border-b border-[#3d5a80]/60">
                Switch Operational Account
              </div>

              {/* Super Admin */}
              <button
                onClick={() => {
                  onSwitchUser({
                    id: 'usr-super-admin',
                    username: 'superadmin',
                    email: 'admin@wechs.multan.pk',
                    name: 'Chaudhary Umair (Director General)',
                    role: 'super_admin',
                    accountLabel: 'Super Admin Access',
                    token: 'WECHS-AUTH-SWITCH-SA',
                    loginTime: new Date().toISOString(),
                  });
                  setShowUserSwitcher(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition ${
                  currentUser.role === 'super_admin'
                    ? 'bg-[#3d5a80] text-[#e0fbfc] font-bold border border-[#98c1d9]/40'
                    : 'text-slate-300 hover:bg-[#293241]'
                }`}
              >
                <div>
                  <div className="font-bold">Super Admin</div>
                  <div className="text-[10px] text-[#98c1d9]">Director General (Add Files &amp; All 6 Desks)</div>
                </div>
                {currentUser.role === 'super_admin' && <CheckCircle2 className="w-3.5 h-3.5 text-[#ee6c4d]" />}
              </button>

              {/* Admin */}
              <button
                onClick={() => {
                  onSwitchUser({
                    id: 'usr-admin',
                    username: 'admin',
                    email: 'operations@wechs.multan.pk',
                    name: 'Rana Tariq Assistant Registrar',
                    role: 'admin',
                    accountLabel: 'Admin Access',
                    token: 'WECHS-AUTH-SWITCH-AD',
                    loginTime: new Date().toISOString(),
                  });
                  setShowUserSwitcher(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition ${
                  currentUser.role === 'admin'
                    ? 'bg-[#3d5a80] text-[#e0fbfc] font-bold border border-[#98c1d9]/40'
                    : 'text-slate-300 hover:bg-[#293241]'
                }`}
              >
                <div>
                  <div className="font-bold">Admin</div>
                  <div className="text-[10px] text-[#98c1d9]">Can schedule for any of 6 Accounts</div>
                </div>
                {currentUser.role === 'admin' && <CheckCircle2 className="w-3.5 h-3.5 text-[#ee6c4d]" />}
              </button>

              <div className="px-2 pt-2 pb-1 text-[9px] font-bold uppercase tracking-wider text-[#98c1d9] border-t border-[#3d5a80]/60">
                Transfer Officers (6 Desks)
              </div>

              {/* 6 Officer Accounts */}
              <div className="max-h-40 overflow-y-auto space-y-0.5">
                {OFFICER_ACCOUNTS.map((acc, idx) => {
                  const isCurrent =
                    currentUser.role === 'transfer_officer' && currentUser.accountId === acc.id;
                  return (
                    <button
                      key={acc.id}
                      onClick={() => {
                        onSwitchUser({
                          id: `usr-officer-${idx + 1}`,
                          username: `officer${idx + 1}`,
                          email: acc.email || `officer${idx + 1}@wechs.multan.pk`,
                          name: `${acc.officerName} (${acc.accountNumber})`,
                          role: 'transfer_officer',
                          accountId: acc.id,
                          accountLabel: `${acc.accountNumber} (${acc.counterName})`,
                          token: `WECHS-AUTH-SWITCH-TO${idx + 1}`,
                          loginTime: new Date().toISOString(),
                        });
                        setShowUserSwitcher(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition ${
                        isCurrent
                          ? 'bg-[#3d5a80] text-[#e0fbfc] font-bold border border-[#98c1d9]/40'
                          : 'text-slate-300 hover:bg-[#293241]'
                      }`}
                    >
                      <div className="truncate">
                        <span className="font-bold">{acc.accountNumber}</span>: {acc.officerName}
                        <div className="text-[10px] text-[#98c1d9] truncate">{acc.counterName}</div>
                      </div>
                      {isCurrent && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#ee6c4d]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
