import React from 'react';
import { 
  Menu, 
  Search, 
  Plus, 
  Download, 
  Calendar, 
  MessageSquare, 
  ShieldCheck, 
  Layers, 
  Banknote,
  UserCheck
} from 'lucide-react';
import { ActiveTab, UserSession } from '../types';

interface TopHeaderProps {
  activeTab: ActiveTab;
  currentUser: UserSession;
  smsCount: number;
  onOpenMobileMenu: () => void;
  onOpenQuickVerify: () => void;
  onOpenSMSLogs: () => void;
  onScheduleSlot: () => void;
  onNewInstallmentFile: () => void;
  onNewCashFile: () => void;
  onDownloadHostingerZip: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeTab,
  currentUser,
  smsCount,
  onOpenMobileMenu,
  onOpenQuickVerify,
  onOpenSMSLogs,
  onScheduleSlot,
  onNewInstallmentFile,
  onNewCashFile,
  onDownloadHostingerZip,
}) => {
  const canAddFiles = currentUser.role === 'super_admin' || currentUser.role === 'admin';

  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return {
          title: 'WECHS Multan Phase III Transfer Overview',
          subtitle: 'Daily slot bookings, counter loads across 6 accounts, and files portfolio',
        };
      case 'transfer-schedule':
        return {
          title: 'Transfer Schedule & Counter Queue',
          subtitle: 'Scheduled slots with auto-SMS notifications to Buyer and Seller mobile numbers',
        };
      case 'files-list':
        return {
          title: 'Phase III Files Portfolio',
          subtitle: 'Installment Quota (Wapda, Mapco, Govt, General) & Cash Files (Khanewal, Mattital, Bosan)',
        };
      case 'quick-verify':
        return {
          title: 'Quick File & Title Verification',
          subtitle: 'Verify buyer and seller credentials, plot specs, and transfer clearance status',
        };
      case 'user-management':
        return {
          title: 'User & Counter Management',
          subtitle: 'Super Admin, Admin, and 6 Transfer Officer Desks (Account 1 to Account 6)',
        };
      case 'settings':
        return {
          title: 'System Settings & Infrastructure',
          subtitle: 'Society profile, SMS Gateway API configuration, Hostinger package exporter',
        };
      default:
        return {
          title: 'WECHS Multan Phase III',
          subtitle: 'Transfer & Land Directorate',
        };
    }
  };

  const { title, subtitle } = getTabTitle();

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200/90 shadow-2xs h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Mobile Menu Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          aria-label="Open Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight truncate">
              {title}
            </h1>
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
              {currentUser.accountLabel || currentUser.role}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 truncate hidden sm:block">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Center: Global Instant Search Bar */}
      <div className="hidden md:flex items-center flex-1 max-w-sm mx-2">
        <div
          onClick={onOpenQuickVerify}
          className="w-full flex items-center justify-between px-3.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50/80 hover:bg-white hover:border-slate-300 text-slate-400 text-xs cursor-pointer shadow-2xs transition group"
        >
          <div className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 transition shrink-0" />
            <span className="text-slate-500 font-medium truncate">
              Search File #, CNIC, or Mauza...
            </span>
          </div>
          <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-slate-500 bg-white border border-slate-200 rounded shrink-0">
            Ctrl K
          </kbd>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Schedule Slot Quick Action */}
        <button
          onClick={onScheduleSlot}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition"
        >
          <Calendar className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Schedule</span> Slot
        </button>

        {/* Super Admin & Admin File Add options */}
        {canAddFiles && (
          <div className="hidden lg:flex items-center gap-1.5">
            <button
              onClick={onNewInstallmentFile}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition"
              title="Add Installment File"
            >
              <Plus className="w-3 h-3 text-emerald-600" />
              <span>Installment</span>
            </button>
            <button
              onClick={onNewCashFile}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition"
              title="Add Cash File"
            >
              <Plus className="w-3 h-3 text-teal-600" />
              <span>Cash</span>
            </button>
          </div>
        )}

        {/* SMS Logs button */}
        <button
          onClick={onOpenSMSLogs}
          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition relative"
          title="SMS Gateway Logs"
        >
          <MessageSquare className="w-4 h-4 text-emerald-700" />
          {smsCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-600 text-white font-bold text-[9px] flex items-center justify-center">
              {smsCount}
            </span>
          )}
        </button>

        {/* Hostinger Package Action */}
        <button
          onClick={onDownloadHostingerZip}
          title="Download Complete Laravel & MySQL Package for Hostinger"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-xs transition"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">Hostinger</span> ZIP
        </button>
      </div>
    </header>
  );
};
