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
  MessageSquare
} from 'lucide-react';
import { ActiveTab, UserSession, InstallmentCategory, CashFileSite } from '../types';
import { OFFICER_ACCOUNTS } from '../data/initialData';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  currentUser: UserSession;
  onSwitchUser: (newUser: UserSession) => void;
  onNewInstallmentFile: () => void;
  onNewCashFile: () => void;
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
        className={`fixed top-0 bottom-0 left-0 z-50 bg-slate-950 text-slate-200 border-r border-slate-800/80 flex flex-col transition-all duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0 w-72' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'lg:w-20' : 'lg:w-72'}`}
      >
        {/* WECHS Multan Phase III Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80 bg-slate-950/90 shrink-0">
          <div
            className="flex items-center gap-3 cursor-pointer overflow-hidden"
            onClick={() => handleNavClick('dashboard')}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-950/60 shrink-0">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            {!isCollapsed && (
              <div className="leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-sm tracking-tight text-white font-sans">
                    WECHS Phase III
                  </span>
                  <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Multan
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium truncate">
                  Transfer &amp; Land Directorate
                </p>
              </div>
            )}
          </div>

          {/* Desktop Collapse Toggle */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white items-center justify-center border border-slate-800 transition"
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
              className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md shadow-emerald-950/40 transition group"
            >
              <Calendar className="w-4 h-4 text-emerald-100" />
              <span>Schedule Transfer Slot</span>
            </button>
          ) : (
            <button
              onClick={() => onScheduleSlot()}
              className="w-full h-10 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-md transition"
              title="Schedule Transfer Slot"
            >
              <Calendar className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Super Admin Navigation Menu */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800">
          {!isCollapsed && (
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-2 flex items-center justify-between">
              <span>Main Menu</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                {currentUser.role === 'super_admin' ? 'Super Admin' : currentUser.role === 'admin' ? 'Admin' : 'Officer'}
              </span>
            </div>
          )}

          {/* 1. Dashboard */}
          <button
            onClick={() => handleNavClick('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs transition ${
              activeTab === 'dashboard'
                ? 'bg-emerald-600/25 text-emerald-300 border border-emerald-500/40 font-bold shadow-xs'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'
            }`}
            title="Dashboard"
          >
            <Building2 className={`w-4 h-4 shrink-0 ${activeTab === 'dashboard' ? 'text-emerald-400' : 'text-slate-400'}`} />
            {!isCollapsed && <span className="truncate">Dashboard</span>}
          </button>

          {/* 2. Transfer Schedule */}
          <button
            onClick={() => handleNavClick('transfer-schedule')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-xs transition ${
              activeTab === 'transfer-schedule'
                ? 'bg-emerald-600/25 text-emerald-300 border border-emerald-500/40 font-bold shadow-xs'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'
            }`}
            title="Transfer Schedule"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Calendar className={`w-4 h-4 shrink-0 ${activeTab === 'transfer-schedule' ? 'text-emerald-400' : 'text-slate-400'}`} />
              {!isCollapsed && <span className="truncate">Transfer Schedule</span>}
            </div>
            {!isCollapsed && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {appointmentCount}
              </span>
            )}
          </button>

          {/* 3. Files list */}
          <div>
            <div
              onClick={() => handleNavClick('files-list')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-xs transition cursor-pointer ${
                activeTab === 'files-list'
                  ? 'bg-emerald-600/25 text-emerald-300 border border-emerald-500/40 font-bold shadow-xs'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'
              }`}
              title="Files list"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Layers className={`w-4 h-4 shrink-0 ${activeTab === 'files-list' ? 'text-emerald-400' : 'text-slate-400'}`} />
                {!isCollapsed && <span className="truncate">Files list</span>}
              </div>
              {!isCollapsed && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-slate-900 text-slate-300 border border-slate-800">
                    {totalFilesCount}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowFilesSubmenu(!showFilesSubmenu);
                    }}
                    className="p-0.5 rounded hover:bg-slate-800 text-slate-400"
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
              <div className="pl-9 pr-2 py-1 space-y-1 border-l border-slate-800/80 ml-5 text-[11px]">
                <div className="text-slate-400 flex items-center justify-between py-0.5">
                  <span>• Installment (A20, B10, C7, D5)</span>
                  <span className="font-mono text-[10px] text-slate-500">{installmentCount}</span>
                </div>
                <div className="text-slate-400 flex items-center justify-between py-0.5">
                  <span>• Cash (Khanewal, Mattital, Bosan)</span>
                  <span className="font-mono text-[10px] text-slate-500">{cashCount}</span>
                </div>
                <div className="text-slate-400 flex items-center justify-between py-0.5">
                  <span>• Executed Transfer Deeds</span>
                  <span className="font-mono text-[10px] text-slate-500">{transferCount}</span>
                </div>
              </div>
            )}
          </div>

          {/* 4. Quick File Verify */}
          <button
            onClick={() => handleNavClick('quick-verify')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs transition ${
              activeTab === 'quick-verify'
                ? 'bg-emerald-600/25 text-emerald-300 border border-emerald-500/40 font-bold shadow-xs'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'
            }`}
            title="Quick File Verify"
          >
            <ShieldCheck className={`w-4 h-4 shrink-0 ${activeTab === 'quick-verify' ? 'text-emerald-400' : 'text-slate-400'}`} />
            {!isCollapsed && <span className="truncate">Quick File Verify</span>}
          </button>

          {/* 5. User Management */}
          <button
            onClick={() => handleNavClick('user-management')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-xs transition ${
              activeTab === 'user-management'
                ? 'bg-emerald-600/25 text-emerald-300 border border-emerald-500/40 font-bold shadow-xs'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'
            }`}
            title="User Management"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Users className={`w-4 h-4 shrink-0 ${activeTab === 'user-management' ? 'text-emerald-400' : 'text-slate-400'}`} />
              {!isCollapsed && <span className="truncate">User Management</span>}
            </div>
            {!isCollapsed && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-slate-900 text-slate-400 border border-slate-800">
                6 Desks
              </span>
            )}
          </button>

          {/* 6. Settings */}
          <button
            onClick={() => handleNavClick('settings')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs transition ${
              activeTab === 'settings'
                ? 'bg-emerald-600/25 text-emerald-300 border border-emerald-500/40 font-bold shadow-xs'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'
            }`}
            title="Settings"
          >
            <SettingsIcon className={`w-4 h-4 shrink-0 ${activeTab === 'settings' ? 'text-emerald-400' : 'text-slate-400'}`} />
            {!isCollapsed && <span className="truncate">Settings</span>}
          </button>

          {/* Super Admin & Admin Quick File Add actions */}
          {!isCollapsed && canAddFiles && (
            <div className="pt-4 mt-2 border-t border-slate-800/60 space-y-2">
              <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Quick File Actions
              </div>
              <div className="flex items-center gap-1.5 px-3">
                <button
                  onClick={onNewInstallmentFile}
                  className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-800/60 text-emerald-300 text-[10px] font-bold transition truncate text-center"
                >
                  + Add Installment
                </button>
                <button
                  onClick={onNewCashFile}
                  className="flex-1 py-1.5 px-2 rounded-lg bg-teal-950/80 hover:bg-teal-900 border border-teal-800/60 text-teal-300 text-[10px] font-bold transition truncate text-center"
                >
                  + Add Cash
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Role & Account Switcher Footer */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950 shrink-0 relative">
          <div
            onClick={() => setShowUserSwitcher(!showUserSwitcher)}
            className="flex items-center justify-between p-2 rounded-xl bg-slate-900/80 hover:bg-slate-900 border border-slate-800/80 cursor-pointer transition"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-inner">
                {currentUser.role === 'super_admin' ? 'SA' : currentUser.role === 'admin' ? 'AD' : 'TO'}
              </div>
              {!isCollapsed && (
                <div className="min-w-0 leading-tight">
                  <div className="font-bold text-xs text-slate-200 truncate">
                    {currentUser.name.split('(')[0]}
                  </div>
                  <div className="text-[10px] text-emerald-400 font-semibold truncate flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    {currentUser.accountLabel || currentUser.role}
                  </div>
                </div>
              )}
            </div>
            {!isCollapsed && <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
          </div>

          {/* Account & Role Switcher Popup */}
          {showUserSwitcher && !isCollapsed && (
            <div className="absolute bottom-full left-3 right-3 mb-2 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-2 z-50 text-xs space-y-1">
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                Switch Operational Account
              </div>

              {/* Super Admin */}
              <button
                onClick={() => {
                  onSwitchUser({
                    id: 'user-super-admin',
                    name: 'Chaudhary Umair (Director General)',
                    role: 'super_admin',
                    accountLabel: 'Super Admin Access',
                  });
                  setShowUserSwitcher(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition ${
                  currentUser.role === 'super_admin'
                    ? 'bg-emerald-600 text-white font-bold'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <div>
                  <div className="font-bold">Super Admin</div>
                  <div className="text-[10px] opacity-80">Director General (Add Files &amp; All 6 Desks)</div>
                </div>
                {currentUser.role === 'super_admin' && <CheckCircle2 className="w-3.5 h-3.5" />}
              </button>

              {/* Admin */}
              <button
                onClick={() => {
                  onSwitchUser({
                    id: 'user-admin',
                    name: 'Assistant Registrar Cooperative',
                    role: 'admin',
                    accountLabel: 'Admin Access',
                  });
                  setShowUserSwitcher(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition ${
                  currentUser.role === 'admin'
                    ? 'bg-emerald-600 text-white font-bold'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <div>
                  <div className="font-bold">Admin</div>
                  <div className="text-[10px] opacity-80">Can schedule for any of 6 Accounts</div>
                </div>
                {currentUser.role === 'admin' && <CheckCircle2 className="w-3.5 h-3.5" />}
              </button>

              <div className="px-2 pt-2 pb-1 text-[9px] font-bold uppercase tracking-wider text-slate-500 border-t border-slate-800">
                Transfer Officers (6 Desks)
              </div>

              {/* 6 Officer Accounts */}
              <div className="max-h-40 overflow-y-auto space-y-0.5">
                {OFFICER_ACCOUNTS.map((acc) => {
                  const isCurrent =
                    currentUser.role === 'transfer_officer' && currentUser.accountId === acc.id;
                  return (
                    <button
                      key={acc.id}
                      onClick={() => {
                        onSwitchUser({
                          id: `user-${acc.id}`,
                          name: `${acc.officerName} (${acc.accountNumber})`,
                          role: 'transfer_officer',
                          accountId: acc.id,
                          accountLabel: `${acc.accountNumber} (${acc.counterName})`,
                        });
                        setShowUserSwitcher(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition ${
                        isCurrent
                          ? 'bg-emerald-600 text-white font-bold'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <div className="truncate">
                        <span className="font-bold">{acc.accountNumber}</span>: {acc.officerName}
                        <div className="text-[10px] opacity-75 truncate">{acc.counterName}</div>
                      </div>
                      {isCurrent && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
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
