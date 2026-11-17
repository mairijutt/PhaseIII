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
  onOpenSMSLogs?: () => void;
  onScheduleSlot?: () => void;
  onAddNewFile?: () => void;
  onNewInstallmentFile?: () => void;
  onNewCashFile?: () => void;
  onDownloadHostingerZip?: () => void;
  onLogout?: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeTab,
  currentUser,
  smsCount,
  onOpenMobileMenu,
  onOpenQuickVerify,
  onAddNewFile,
  onLogout,
}) => {
  const canAddFiles = currentUser.role === 'super_admin' || currentUser.role === 'admin';

  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return {
          title: '',
          subtitle: '',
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
      case 'sms-logs':
        return {
          title: 'SMS Dispatch Logs & Audit Trail',
          subtitle: 'Real-time logs of automated booking confirmation SMS delivered to Buyer and Seller',
        };
      case 'user-management':
        return {
          title: 'User & Counter Management',
          subtitle: 'Super Admin, Admin, and 6 Transfer Officer Desks (Account 1 to Account 6)',
        };
      case 'audit-logs':
        return {
          title: 'System Security & Audit Trail',
          subtitle: 'Comprehensive audit history of user logins, role assignments, plot mutations, and deletions',
        };
      case 'add-file':
        return {
          title: 'Register New File',
          subtitle: 'Installment Quota (Wapda, Mapco, Govt, General) or Cash Road Site File Registration',
        };
      case 'transfer-application':
        return {
          title: 'Execute Counter Transfer Deed',
          subtitle: 'In-person verification of Seller & Buyer, Challan Fee, and Biometric Attestation',
        };
      case 'transfer-manager':
        return {
          title: 'Transfer Manager — Saved Transfer Deeds',
          subtitle: 'Open saved deeds, print for ink thumb impressions & signatures, upload scanned files & complete transfer',
        };
      case 'file-certificate':
        return {
          title: 'Official File Certificates',
          subtitle: 'Auto-generated A4 certificates for completed transfers and respective files',
        };
      case 'settings':
        return {
          title: 'System Settings & Infrastructure',
          subtitle: 'Society profile, SMS Gateway API configuration, Hostinger package exporter',
        };
      default:
        return {
          title: '',
          subtitle: '',
        };
    }
  };

  const { title, subtitle } = getTabTitle();

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200/90 shadow-2xs h-16 px-4 sm:px-6 flex items-center justify-between gap-3 print:hidden">
      {/* Left: Mobile Menu Toggle & Page Title (Non-dashboard pages) */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#293241] transition shrink-0"
          aria-label="Open Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {title && (
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-black text-[#293241] tracking-tight truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[11px] text-[#3d5a80] font-medium truncate hidden sm:block">
                {subtitle}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Center: Global Instant Search Bar (Hidden for Transfer Manager) */}
      {currentUser.role !== 'transfer_manager' && (
        <div className="hidden md:flex items-center flex-1 max-w-sm mx-2">
          <div
            onClick={onOpenQuickVerify}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/80 hover:bg-white hover:border-[#3d5a80] text-slate-400 text-xs cursor-pointer shadow-2xs transition group"
          >
            <div className="flex items-center gap-2 truncate">
              <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#3d5a80] transition shrink-0" />
              <span className="text-slate-500 font-medium truncate">
                Search File #, CNIC, or Mauza...
              </span>
            </div>
            <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-[#3d5a80] bg-[#e0fbfc] border border-[#98c1d9] rounded shrink-0">
              Ctrl K
            </kbd>
          </div>
        </div>
      )}

      {/* Right: Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Super Admin & Admin File Add option */}
        {canAddFiles && onAddNewFile && (
          <button
            onClick={onAddNewFile}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3d5a80] hover:bg-[#293241] text-white font-bold text-xs shadow-sm transition"
            title="Add File"
          >
            <Plus className="w-3.5 h-3.5 text-[#e0fbfc]" />
            <span>+ Add File</span>
          </button>
        )}

        {/* Header Sign Out Button */}
        {onLogout && (
          <button
            onClick={onLogout}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50/60 hover:bg-rose-100 text-rose-700 font-bold text-xs transition"
            title="Sign Out"
          >
            <span>Sign Out</span>
          </button>
        )}
      </div>
    </header>
  );
};
