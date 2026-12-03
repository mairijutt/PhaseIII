/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  getInstallmentFiles, 
  saveInstallmentFiles, 
  getCashFiles, 
  saveCashFiles, 
  resetToInitialData,
  getAppointments,
  saveAppointments,
  getTransferApplications,
  saveTransferApplications,
  getUserSession,
  saveUserSession,
  getFileCertificates,
  syncCompletedTransferRecord,
  syncAllCompletedTransfers,
  ensureCertificateForFile,
  importDatabaseBackup,
  formatPKR
} from './services/storageService';
import { getSMSLogs } from './services/smsService';
import { downloadLaravelHostingerZip, downloadMySQLDump } from './services/laravelGenerator';
import { logAuditEvent } from './services/auditService';
import { 
  InstallmentFile, 
  CashFile, 
  ActiveTab, 
  InstallmentCategory, 
  CashFileSite,
  TransferSlotAppointment,
  TransferApplication,
  ScannedDocument,
  FileCertificateRecord,
  UserSession,
  SMSLog
} from './types';

// Components
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { Dashboard } from './components/Dashboard';
import { InstallmentFilesList } from './components/InstallmentFilesList';
import { InstallmentFileDetail } from './components/InstallmentFileDetail';
import { AddFileModal } from './components/AddFileModal';
import { CashFilesList } from './components/CashFilesList';
import { CashFileDetail } from './components/CashFileDetail';
import { QuickVerifyModal } from './components/QuickVerifyModal';
import { TransfersList } from './components/TransfersList';
import { HostingerLaravelHub } from './components/HostingerLaravelHub';

// WECHS Multan Phase III Modules
import { TransferSlotsList } from './components/wechs/TransferSlotsList';
import { ScheduleSlotModal } from './components/wechs/ScheduleSlotModal';
import { TransferApplicationModal } from './components/wechs/TransferApplicationModal';
import { PrintTransferApplicationModal } from './components/wechs/PrintTransferApplicationModal';
import { SMSLogsModal } from './components/wechs/SMSLogsModal';

// Super Admin Views & Pages
import { FilesListView, FilesSubTab } from './components/views/FilesListView';
import { QuickFileVerifyView } from './components/views/QuickFileVerifyView';
import { SMSLogsView } from './components/views/SMSLogsView';
import { SettingsView } from './components/views/SettingsView';
import { UserManagementView } from './components/views/UserManagementView';
import { AddFileView } from './components/views/AddFileView';
import { TransferApplicationView } from './components/views/TransferApplicationView';
import { TransferManagerView } from './components/views/TransferManagerView';
import { NewFileCertificateView } from './components/views/NewFileCertificateView';
import { AuditLogsView } from './components/views/AuditLogsView';
import { LoginPage } from './components/auth/LoginPage';
import { 
  getStoredSession, 
  saveSession, 
  logout as authLogout, 
  canAccessTab,
  validateSessionIpAccess
} from './services/authService';
import { detectClientIp } from './services/ipService';

export default function App() {
  const [installmentFiles, setInstallmentFiles] = useState<InstallmentFile[]>([]);
  const [cashFiles, setCashFiles] = useState<CashFile[]>([]);
  const [appointments, setAppointments] = useState<TransferSlotAppointment[]>([]);
  const [transferApplications, setTransferApplications] = useState<TransferApplication[]>([]);
  const [smsLogs, setSmsLogs] = useState<SMSLog[]>([]);
  const [currentUser, setCurrentUser] = useState<UserSession | null>(getStoredSession());
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Sidebar Layout States
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Sub-filter states from sidebar
  const [categoryFilter, setCategoryFilter] = useState<InstallmentCategory | 'ALL'>('ALL');
  const [siteFilter, setSiteFilter] = useState<string>('ALL');

  // Selected files for detail view
  const [selectedInstallmentFile, setSelectedInstallmentFile] = useState<InstallmentFile | null>(null);
  const [selectedCashFile, setSelectedCashFile] = useState<CashFile | null>(null);

  // WECHS Modals
  const [isScheduleSlotOpen, setIsScheduleSlotOpen] = useState<boolean>(false);
  const [appointmentToEdit, setAppointmentToEdit] = useState<TransferSlotAppointment | null>(null);
  const [isTransferAppModalOpen, setIsTransferAppModalOpen] = useState<boolean>(false);
  const [activeAppointmentForApp, setActiveAppointmentForApp] = useState<TransferSlotAppointment | null>(null);
  const [lockedAppToView, setLockedAppToView] = useState<TransferApplication | null>(null);
  const [selectedManagerAppId, setSelectedManagerAppId] = useState<string | null>(null);
  const [managerStatusFilter, setManagerStatusFilter] = useState<'PENDING' | 'COMPLETED' | 'ALL'>('PENDING');
  const [scheduleAccountFilter, setScheduleAccountFilter] = useState<string>('ALL');
  const [deedReturnTab, setDeedReturnTab] = useState<ActiveTab | null>(null);
  const [filesSubTab, setFilesSubTab] = useState<FilesSubTab>('installment');
  const [fileCertificates, setFileCertificates] = useState<FileCertificateRecord[]>([]);
  const [selectedCertificateId, setSelectedCertificateId] = useState<string | null>(null);
  const [certReturnTab, setCertReturnTab] = useState<ActiveTab>('files-list');
  const [isPrintTransferAppOpen, setIsPrintTransferAppOpen] = useState<boolean>(false);
  const [applicationToPrint, setApplicationToPrint] = useState<TransferApplication | null>(null);
  const [isSMSLogsModalOpen, setIsSMSLogsModalOpen] = useState<boolean>(false);

  // Add File initial category for AddFileView page
  const [initialAddFileType, setInitialAddFileType] = useState<'Installment' | 'Cash'>('Installment');

  // Quick verify modal
  const [isQuickVerifyOpen, setIsQuickVerifyOpen] = useState(false);

  // Initialize data on mount & verify IP access for restored session
  useEffect(() => {
    const synced = syncAllCompletedTransfers();
    setInstallmentFiles(synced.installmentFiles);
    setCashFiles(synced.cashFiles);
    setAppointments(getAppointments());
    setTransferApplications(synced.transferApplications);
    setFileCertificates(synced.certificates);
    setSmsLogs(getSMSLogs());
    const stored = getStoredSession();
    if (stored) {
      setCurrentUser(stored);
      detectClientIp(true).then((res) => {
        const check = validateSessionIpAccess(stored, res.ip);
        if (!check.valid) {
          authLogout(stored);
          setCurrentUser(null);
          setAuthNotice(check.reason || 'Session terminated: Workstation IP is not authorized for this account.');
        }
      });
    } else {
      detectClientIp(true);
    }
  }, []);

  // Refresh SMS logs on modal open
  const handleOpenSMSLogs = () => {
    setSmsLogs(getSMSLogs());
    setIsSMSLogsModalOpen(true);
  };

  // Switch User Session (with IP validation)
  const handleSwitchUser = async (newUser: UserSession) => {
    const res = await detectClientIp(false);
    const check = validateSessionIpAccess(newUser, res.ip);
    if (!check.valid) {
      alert(check.reason || 'IP Access Denied for this account.');
      return;
    }
    const withIp: UserSession = { ...newUser, loginIp: res.ip || newUser.loginIp };
    setCurrentUser(withIp);
    saveSession(withIp);
    saveUserSession(withIp);
  };

  // Logout session
  const handleLogout = () => {
    authLogout(currentUser);
    setAuthNotice(null);
    setCurrentUser(null);
  };

  // Role-guarded tab navigation
  const handleNavigateTab = (tab: ActiveTab) => {
    if (currentUser && !canAccessTab(currentUser.role, tab)) {
      alert(`Access Restricted: Your assigned role (${currentUser.role}) does not have permission to access the ${tab} module.`);
      return;
    }
    if (tab === 'transfer-manager') {
      setSelectedManagerAppId(null);
      setManagerStatusFilter('PENDING');
      setDeedReturnTab(null);
    }
    if (tab === 'transfer-schedule') {
      setScheduleAccountFilter('ALL');
    }
    if (tab === 'file-certificate') {
      setSelectedCertificateId(null);
    }
    setActiveTab(tab);
    setSelectedInstallmentFile(null);
    setSelectedCashFile(null);
  };

  // Appointment booked handler
  const handleAppointmentBooked = (appointment: TransferSlotAppointment) => {
    const updated = [appointment, ...appointments];
    setAppointments(updated);
    saveAppointments(updated);
    setSmsLogs(getSMSLogs());
  };

  // Admin-only appointment edit handler (strictly before transfer has started)
  const handleAppointmentUpdated = (updatedAppointment: TransferSlotAppointment) => {
    if (!currentUser || (currentUser.role !== 'admin' && currentUser.role !== 'super_admin')) {
      alert('Only Admin can edit a scheduled transfer slot.');
      return;
    }

    const existing = appointments.find((a) => a.id === updatedAppointment.id);
    const hasStartedTransfer =
      !existing ||
      existing.status !== 'Scheduled' ||
      Boolean(existing.transferApplicationId) ||
      transferApplications.some((app) => app.appointmentId === updatedAppointment.id);

    if (hasStartedTransfer) {
      alert('Schedule cannot be edited after the transfer has already been started.');
      return;
    }

    const updated = appointments.map((a) =>
      a.id === updatedAppointment.id ? updatedAppointment : a
    );
    setAppointments(updated);
    saveAppointments(updated);
    setSmsLogs(getSMSLogs());

    logAuditEvent({
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'SCHEDULE_SLOT',
      targetType: 'appointment',
      targetId: updatedAppointment.id,
      ipAddress: currentUser.loginIp,
      details: `Schedule ${updatedAppointment.tokenNumber} edited by ${currentUser.name} before transfer start (${updatedAppointment.slotDate} ${updatedAppointment.slotTime} • ${updatedAppointment.accountName}).`,
    });
  };

  // Open Add File Form as a PAGE (no popup as requested!)
  const handleOpenAddFilePage = (type: 'Installment' | 'Cash' = 'Installment') => {
    setInitialAddFileType(type);
    setSelectedInstallmentFile(null);
    setSelectedCashFile(null);
    setActiveTab('add-file');
  };

  // Start Transfer Application on Counter as a PAGE (no popup as requested!)
  const handleStartTransferApplication = (appointment?: TransferSlotAppointment) => {
    setLockedAppToView(null);
    setActiveAppointmentForApp(appointment || null);
    setSelectedInstallmentFile(null);
    setSelectedCashFile(null);
    setActiveTab('transfer-application');
  };

  // Stage 1: Officer Saves Transfer Deed -> Locked against officer edits, queued for Transfer Manager
  const handleApplicationSaved = (app: TransferApplication, shouldPrint: boolean = false) => {
    const exists = transferApplications.some((a) => a.id === app.id);
    const updatedApps = exists
      ? transferApplications.map((a) => (a.id === app.id ? app : a))
      : [app, ...transferApplications];
    setTransferApplications(updatedApps);
    saveTransferApplications(updatedApps);

    // Keep locked deed visible on the form so Officer cannot edit after saving
    setLockedAppToView(app);

    // If linked to an appointment, mark appointment as Pending Manager
    if (app.appointmentId) {
      const updatedApts = appointments.map((a) =>
        a.id === app.appointmentId
          ? { ...a, status: 'Pending Manager' as const, transferApplicationId: app.id, updatedAt: new Date().toISOString() }
          : a
      );
      setAppointments(updatedApts);
      saveAppointments(updatedApts);
    }

    if (shouldPrint) {
      setApplicationToPrint(app);
      setIsPrintTransferAppOpen(true);
    }
  };

  // Stage 2 (Draft): Transfer Manager saves uploaded scanned documents before finalizing
  const handleUpdateScannedDocuments = (
    applicationId: string,
    scannedDocuments: ScannedDocument[]
  ) => {
    const updatedApps = transferApplications.map((a) =>
      a.id === applicationId ? { ...a, scannedDocuments } : a
    );
    setTransferApplications(updatedApps);
    saveTransferApplications(updatedApps);
  };

  // Open auto-generated File Certificate for a completed TransferApplication
  const handleOpenCertificateForApp = (app: TransferApplication) => {
    let cert = fileCertificates.find(
      (c) => c.applicationNo === app.applicationNo || c.id === `cert-${app.id}`
    );
    if (!cert) {
      const syncResult = syncCompletedTransferRecord(app);
      setInstallmentFiles(syncResult.installmentFiles);
      setCashFiles(syncResult.cashFiles);
      setFileCertificates(syncResult.certificates);
      cert = syncResult.certificate;
    }
    setCertReturnTab(activeTab);
    setSelectedCertificateId(cert.id);
    setActiveTab('file-certificate');
  };

  // Open auto-generated File Certificate by File No. (from Files List or File Detail)
  const handleOpenCertificateForFileNo = (fileNo: string) => {
    const clean = fileNo.trim().toLowerCase();
    let cert = fileCertificates.find((c) => c.fileNo.trim().toLowerCase() === clean) || null;
    if (!cert) {
      const ensured = ensureCertificateForFile(fileNo);
      setFileCertificates(ensured.certificates);
      cert = ensured.certificate;
    }
    if (!cert) return;
    setCertReturnTab(activeTab);
    setSelectedCertificateId(cert.id);
    setActiveTab('file-certificate');
  };

  // Stage 2 (Final): Transfer Manager prints, attaches scanned documents, and completes transfer
  // Automatically creates/updates the File in system with Seller -> Buyer history & generates its File Certificate
  const handleFinalizeTransferByManager = (
    applicationId: string,
    scannedDocuments: ScannedDocument[],
    managerNotes?: string
  ) => {
    const targetApp = transferApplications.find((a) => a.id === applicationId);
    if (!targetApp) return;

    const now = new Date().toISOString();
    const baseFinalizedApp: TransferApplication = {
      ...targetApp,
      status: 'Completed',
      lockedByOfficer: true,
      scannedDocuments,
      managerFinalizedAt: now,
      managerFinalizedBy: currentUser?.name || 'Transfer Manager',
      remarks: managerNotes
        ? `${targetApp.remarks ? `${targetApp.remarks} | ` : ''}Manager Note: ${managerNotes}`
        : targetApp.remarks,
    };

    const syncResult = syncCompletedTransferRecord(baseFinalizedApp);
    const finalizedApp: TransferApplication = {
      ...baseFinalizedApp,
      matchedFileId: syncResult.matchedFileId || baseFinalizedApp.matchedFileId,
    };

    const updatedApps = transferApplications.map((a) =>
      a.id === applicationId ? finalizedApp : a
    );
    setTransferApplications(updatedApps);
    saveTransferApplications(updatedApps);

    // Sync files & auto-generated certificates state immediately
    setInstallmentFiles(syncResult.installmentFiles);
    setCashFiles(syncResult.cashFiles);
    setFileCertificates(syncResult.certificates);

    // Update linked appointment to Completed
    if (finalizedApp.appointmentId) {
      const updatedApts = appointments.map((a) =>
        a.id === finalizedApp.appointmentId
          ? { ...a, status: 'Completed' as const, transferApplicationId: finalizedApp.id, updatedAt: now }
          : a
      );
      setAppointments(updatedApts);
      saveAppointments(updatedApts);
    }

    const fileNoQuery =
      finalizedApp.fileCategoryType === 'Installment'
        ? finalizedApp.installmentFileNo || finalizedApp.applicationNo
        : finalizedApp.cashFileNo || finalizedApp.applicationNo;

    if (currentUser) {
      logAuditEvent({
        userId: currentUser.id,
        userName: currentUser.name,
        userRole: currentUser.role,
        action: 'EXECUTE_TRANSFER',
        targetType: 'application',
        targetId: finalizedApp.id,
        ipAddress: currentUser.loginIp,
        details: `Transfer finalized by ${currentUser.name} for Deed ${finalizedApp.applicationNo} (File ${fileNoQuery}). ${
          syncResult.createdNewFile ? 'New file created with mutation history.' : 'Existing file ownership & history updated.'
        } Auto-issued Certificate ${syncResult.certificate.certificateNo}.`,
      });
    }
  };

  // Keyboard Shortcut: Ctrl+K or Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsQuickVerifyOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Save Installment File (Creation only — files cannot be edited once created)
  const handleSaveInstallmentFile = (file: InstallmentFile) => {
    const normalizedNo = file.fileNo.trim().toLowerCase();
    const alreadyExists = installmentFiles.some(
      (f) => f.id === file.id || f.fileNo.trim().toLowerCase() === normalizedNo
    );
    if (alreadyExists) {
      alert(`File ${file.fileNo} already exists. Created files cannot be edited.`);
      return;
    }
    const updated = [file, ...installmentFiles];
    setInstallmentFiles(updated);
    saveInstallmentFiles(updated);
    const ensured = ensureCertificateForFile(file.fileNo);
    setFileCertificates(ensured.certificates);
  };

  // Delete Installment File
  const handleDeleteInstallmentFile = (id: string) => {
    const updated = installmentFiles.filter((f) => f.id !== id);
    setInstallmentFiles(updated);
    saveInstallmentFiles(updated);
    if (selectedInstallmentFile?.id === id) {
      setSelectedInstallmentFile(null);
    }
  };

  // Save Cash File (Creation only — files cannot be edited once created)
  const handleSaveCashFile = (file: CashFile) => {
    const normalizedNo = file.fileNo.trim().toLowerCase();
    const alreadyExists = cashFiles.some(
      (f) => f.id === file.id || f.fileNo.trim().toLowerCase() === normalizedNo
    );
    if (alreadyExists) {
      alert(`Cash File ${file.fileNo} already exists. Created files cannot be edited.`);
      return;
    }
    const updated = [file, ...cashFiles];
    setCashFiles(updated);
    saveCashFiles(updated);
    const ensured = ensureCertificateForFile(file.fileNo);
    setFileCertificates(ensured.certificates);
  };

  // Delete Cash File
  const handleDeleteCashFile = (id: string) => {
    const updated = cashFiles.filter((f) => f.id !== id);
    setCashFiles(updated);
    saveCashFiles(updated);
    if (selectedCashFile?.id === id) {
      setSelectedCashFile(null);
    }
  };

  // Reset to initial demo data (all modules)
  const handleResetData = () => {
    resetToInitialData();
    const synced = syncAllCompletedTransfers();
    setInstallmentFiles(synced.installmentFiles);
    setCashFiles(synced.cashFiles);
    setAppointments(getAppointments());
    setTransferApplications(synced.transferApplications);
    setFileCertificates(synced.certificates);
    setSmsLogs(getSMSLogs());
    setSelectedInstallmentFile(null);
    setSelectedCashFile(null);
    setSelectedManagerAppId(null);
    setAppointmentToEdit(null);
    setActiveAppointmentForApp(null);
    setLockedAppToView(null);
    setApplicationToPrint(null);
    setSelectedCertificateId(null);
  };

  // Import JSON backup across all modules
  const handleImportData = (
    rawBackup: unknown,
    options?: { includeUsers?: boolean }
  ): { success: boolean; message: string } => {
    try {
      const restored = importDatabaseBackup(rawBackup, options);
      setInstallmentFiles(restored.installmentFiles);
      setCashFiles(restored.cashFiles);
      setAppointments(restored.appointments);
      setTransferApplications(restored.transferApplications);
      setFileCertificates(restored.certificates);
      setSmsLogs(restored.smsLogs);
      setSelectedInstallmentFile(null);
      setSelectedCashFile(null);
      setSelectedManagerAppId(null);
      setAppointmentToEdit(null);
      setActiveAppointmentForApp(null);
      setLockedAppToView(null);
      setApplicationToPrint(null);
      setSelectedCertificateId(null);

      if (currentUser) {
        logAuditEvent({
          userId: currentUser.id,
          userName: currentUser.name,
          userRole: currentUser.role,
          action: 'UPDATE_SETTINGS',
          targetType: 'setting',
          details: `Imported JSON backup (${restored.installmentFiles.length} installment files, ${restored.cashFiles.length} cash files, ${restored.appointments.length} schedules, ${restored.transferApplications.length} transfer deeds, ${restored.certificates.length} certificates, ${restored.scannedDocumentsCount} scanned documents).`,
        });
      }

      return {
        success: true,
        message: `Backup restored: ${restored.installmentFiles.length} Installment Files, ${restored.cashFiles.length} Cash Files, ${restored.appointments.length} Schedules, ${restored.transferApplications.length} Transfer Deeds, ${restored.certificates.length} Certificates, and ${restored.scannedDocumentsCount} Scanned Documents.`,
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Failed to restore JSON backup.',
      };
    }
  };

  const totalTransfersCount = transferApplications.length +
    installmentFiles.reduce((acc, f) => acc + (f.transferHistory?.length || 0), 0) +
    cashFiles.reduce((acc, f) => acc + (f.transferHistory?.length || 0), 0);

  // If not logged in, render dedicated modern LoginPage
  if (!currentUser) {
    return (
      <LoginPage
        initialNotice={authNotice}
        onLoginSuccess={(session) => {
          setAuthNotice(null);
          setCurrentUser(session);
          setActiveTab('dashboard');
        }}
      />
    );
  }

  // Officer-specific allocation filtering (RBAC)
  const isOfficer = currentUser.role === 'transfer_officer';
  const visibleAppointments =
    isOfficer && currentUser.accountId
      ? appointments.filter((a) => a.accountId === currentUser.accountId)
      : appointments;

  const visibleTransferApps =
    isOfficer && currentUser.accountId
      ? transferApplications.filter((a) => a.accountId === currentUser.accountId)
      : transferApplications;

  const visibleSmsLogs =
    isOfficer && currentUser.accountId
      ? smsLogs.filter((log) => {
          if (log.appointmentId) {
            return visibleAppointments.some((a) => a.id === log.appointmentId);
          }
          return visibleAppointments.some(
            (a) => a.buyerPhone === log.recipientPhone || a.sellerPhone === log.recipientPhone
          );
        })
      : smsLogs;

  return (
    <div className="min-h-screen bg-slate-100/80 font-sans text-slate-800 flex">
      {/* 1. Left Side Menu (Sidebar) */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleNavigateTab}
        currentUser={currentUser}
        onSwitchUser={handleSwitchUser}
        onLogout={handleLogout}
        onAddNewFile={() => handleOpenAddFilePage('Installment')}
        onNewInstallmentFile={() => handleOpenAddFilePage('Installment')}
        onNewCashFile={() => handleOpenAddFilePage('Cash')}
        onScheduleSlot={() => setIsScheduleSlotOpen(true)}
        onOpenQuickVerify={() => setIsQuickVerifyOpen(true)}
        onOpenSMSLogs={handleOpenSMSLogs}
        onDownloadHostingerZip={() => downloadLaravelHostingerZip(installmentFiles, cashFiles)}
        appointmentCount={visibleAppointments.length}
        installmentCount={installmentFiles.length}
        cashCount={cashFiles.length}
        transferCount={isOfficer ? visibleTransferApps.length : totalTransfersCount}
        smsCount={isOfficer ? visibleSmsLogs.length : smsLogs.length}
        pendingManagerCount={transferApplications.filter((a) => a.status !== 'Completed').length}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
        onSelectCategoryFilter={(cat) => {
          setCategoryFilter(cat);
          setSelectedInstallmentFile(null);
        }}
        onSelectSiteFilter={(site) => {
          setSiteFilter(site);
          setSelectedCashFile(null);
        }}
        filesSubTab={filesSubTab}
        onSelectFilesSubTab={(subTab) => {
          setFilesSubTab(subTab);
          setCategoryFilter('ALL');
          setSiteFilter('ALL');
          setSelectedInstallmentFile(null);
          setSelectedCashFile(null);
          handleNavigateTab('files-list');
        }}
      />

      {/* 2. Main Content Layout Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out ${
          isPrintTransferAppOpen
            ? 'print:hidden'
            : 'print:pl-0'
        } ${
          isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-72'
        }`}
      >
        {/* Top Header */}
        <TopHeader
          activeTab={activeTab}
          currentUser={currentUser}
          smsCount={isOfficer ? visibleSmsLogs.length : smsLogs.length}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
          onOpenQuickVerify={() => setIsQuickVerifyOpen(true)}
          onAddNewFile={() => handleOpenAddFilePage('Installment')}
          onLogout={handleLogout}
        />

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* Tab 1: Dashboard */}
          {activeTab === 'dashboard' && (
            <Dashboard
              installmentFiles={installmentFiles}
              cashFiles={cashFiles}
              appointments={visibleAppointments}
              allAppointments={appointments}
              transferApplications={visibleTransferApps}
              currentUser={currentUser}
              smsCount={isOfficer ? visibleSmsLogs.length : smsLogs.length}
              onScheduleSlot={() => {
                setAppointmentToEdit(null);
                setIsScheduleSlotOpen(true);
              }}
              onEditSlot={(apt) => {
                setAppointmentToEdit(apt);
                setIsScheduleSlotOpen(true);
              }}
              onStartTransferApplication={handleStartTransferApplication}
              onSelectInstallmentFile={(file) => {
                setSelectedInstallmentFile(file);
                setActiveTab('files-list');
              }}
              onSelectCashFile={(file) => {
                setSelectedCashFile(file);
                setActiveTab('files-list');
              }}
              onAddNewFile={() => handleOpenAddFilePage('Installment')}
              onNavigateToDeploymentHub={() => setActiveTab('settings')}
              onNavigateToAppointments={(accountId) => {
                setScheduleAccountFilter(accountId || 'ALL');
                setActiveTab('transfer-schedule');
              }}
              onNavigateToSavedDeeds={(appId, statusFilter) => {
                setSelectedManagerAppId(appId || null);
                setManagerStatusFilter(statusFilter || (appId ? 'ALL' : 'PENDING'));
                setDeedReturnTab(appId ? 'dashboard' : null);
                setActiveTab('transfer-manager');
              }}
              onNavigateToFiles={(subTab, options) => {
                setFilesSubTab(subTab);
                setCategoryFilter(options?.category ?? 'ALL');
                setSiteFilter(options?.site ?? 'ALL');
                setSelectedInstallmentFile(null);
                setSelectedCashFile(null);
                setActiveTab('files-list');
              }}
              onNavigateToSMSLogs={() => {
                setSmsLogs(getSMSLogs());
                setActiveTab('sms-logs');
              }}
              onDownloadHostingerZip={() => downloadLaravelHostingerZip(installmentFiles, cashFiles)}
            />
          )}

          {/* Tab 2: Transfer Schedule */}
          {activeTab === 'transfer-schedule' && (
            <TransferSlotsList
              appointments={visibleAppointments}
              transferApplications={visibleTransferApps}
              currentUser={currentUser}
              initialAccountFilter={scheduleAccountFilter}
              onScheduleNewSlot={() => {
                setAppointmentToEdit(null);
                setIsScheduleSlotOpen(true);
              }}
              onEditSlot={(apt) => {
                setAppointmentToEdit(apt);
                setIsScheduleSlotOpen(true);
              }}
              onStartTransferApplication={handleStartTransferApplication}
              onViewApplication={(appId) => {
                const found = transferApplications.find((a) => a.id === appId);
                if (!found) return;
                setSelectedManagerAppId(found.id);
                setDeedReturnTab('transfer-schedule');
                setActiveTab('transfer-manager');
              }}
            />
          )}

          {/* Tab 3: Files list (Installment, Cash, and Executed Deeds) */}
          {activeTab === 'files-list' && (
            <>
              {selectedInstallmentFile ? (
                <InstallmentFileDetail
                  file={selectedInstallmentFile}
                  transferApplications={transferApplications.filter(
                    (a) =>
                      a.fileCategoryType === 'Installment' &&
                      (a.matchedFileId === selectedInstallmentFile.id ||
                        (a.installmentFileNo || '').trim().toLowerCase() ===
                          selectedInstallmentFile.fileNo.trim().toLowerCase())
                  )}
                  onBack={() => setSelectedInstallmentFile(null)}
                  onViewCertificate={() => handleOpenCertificateForFileNo(selectedInstallmentFile.fileNo)}
                  onViewTransferApp={(app) => {
                    setSelectedManagerAppId(app.id);
                    setDeedReturnTab('files-list');
                    setActiveTab('transfer-manager');
                  }}
                />
              ) : selectedCashFile ? (
                <CashFileDetail
                  file={selectedCashFile}
                  transferApplications={transferApplications.filter(
                    (a) =>
                      a.fileCategoryType === 'Cash' &&
                      (a.matchedFileId === selectedCashFile.id ||
                        (a.cashFileNo || '').trim().toLowerCase() ===
                          selectedCashFile.fileNo.trim().toLowerCase())
                  )}
                  onBack={() => setSelectedCashFile(null)}
                  onViewCertificate={() => handleOpenCertificateForFileNo(selectedCashFile.fileNo)}
                  onViewTransferApp={(app) => {
                    setSelectedManagerAppId(app.id);
                    setDeedReturnTab('files-list');
                    setActiveTab('transfer-manager');
                  }}
                />
              ) : (
                <FilesListView
                  currentUser={currentUser}
                  installmentFiles={installmentFiles}
                  cashFiles={cashFiles}
                  transferApplications={transferApplications}
                  fileCertificates={fileCertificates}
                  activeSubTab={filesSubTab}
                  onSubTabChange={setFilesSubTab}
                  initialCategory={categoryFilter}
                  initialSite={siteFilter}
                  onOpenCertificateByFileNo={handleOpenCertificateForFileNo}
                  onSelectInstallmentFile={(file) => setSelectedInstallmentFile(file)}
                  onSelectCashFile={(file) => setSelectedCashFile(file)}
                  onAddNewFile={() => handleOpenAddFilePage('Installment')}
                  onNewInstallmentFile={() => handleOpenAddFilePage('Installment')}
                  onNewCashFile={() => handleOpenAddFilePage('Cash')}
                  onPrintTransferApp={(app) => {
                    setApplicationToPrint(app);
                    setIsPrintTransferAppOpen(true);
                  }}
                  onViewTransferApp={(app) => {
                    setSelectedManagerAppId(app.id);
                    setDeedReturnTab('files-list');
                    setActiveTab('transfer-manager');
                  }}
                  onOpenFileCertificate={handleOpenCertificateForApp}
                  onDeleteInstallmentFile={handleDeleteInstallmentFile}
                  onDeleteCashFile={handleDeleteCashFile}
                />
              )}
            </>
          )}

          {/* Tab 4: Quick File Verify */}
          {activeTab === 'quick-verify' && (
            <QuickFileVerifyView
              currentUser={currentUser}
              installmentFiles={installmentFiles}
              cashFiles={cashFiles}
              onSelectInstallmentFile={(file) => {
                setSelectedInstallmentFile(file);
                setActiveTab('files-list');
              }}
              onSelectCashFile={(file) => {
                setSelectedCashFile(file);
                setActiveTab('files-list');
              }}
            />
          )}

          {/* Tab 5: SMS Logs */}
          {activeTab === 'sms-logs' && (
            <SMSLogsView
              logs={isOfficer ? visibleSmsLogs : smsLogs}
              currentUser={currentUser}
              onRefreshLogs={() => setSmsLogs(getSMSLogs())}
              onNavigateToSettings={() => setActiveTab('settings')}
            />
          )}

          {/* Tab 6: User Management */}
          {activeTab === 'user-management' && (
            <UserManagementView
              currentUser={currentUser}
              onSwitchUser={handleSwitchUser}
            />
          )}

          {/* Tab 7: Audit Logs (Super Admin only) */}
          {activeTab === 'audit-logs' && (
            <AuditLogsView currentUser={currentUser} />
          )}

          {/* Tab 8: Settings */}
          {activeTab === 'settings' && (
            <SettingsView
              currentUser={currentUser}
              installmentFiles={installmentFiles}
              cashFiles={cashFiles}
              appointments={appointments}
              transferApplications={transferApplications}
              fileCertificates={fileCertificates}
              smsLogs={smsLogs}
              onResetData={handleResetData}
              onImportData={handleImportData}
              onOpenSMSLogs={handleOpenSMSLogs}
            />
          )}

          {/* Tab 7: Add File (Full Page - No Popup) */}
          {activeTab === 'add-file' && (
            <AddFileView
              currentUser={currentUser}
              onBack={() => setActiveTab('files-list')}
              onSaveInstallment={(file) => {
                handleSaveInstallmentFile(file);
                setActiveTab('files-list');
              }}
              onSaveCash={(file) => {
                handleSaveCashFile(file);
                setActiveTab('files-list');
              }}
              initialType={initialAddFileType}
            />
          )}

          {/* Tab 8: Files Transfer Application (Full Page - No Popup) */}
          {activeTab === 'transfer-application' && (
            <TransferApplicationView
              currentUser={currentUser}
              appointment={activeAppointmentForApp}
              existingApplication={lockedAppToView}
              installmentFiles={installmentFiles}
              cashFiles={cashFiles}
              onBack={() => {
                setActiveAppointmentForApp(null);
                setLockedAppToView(null);
                setActiveTab('transfer-schedule');
              }}
              onApplicationSaved={handleApplicationSaved}
              onPrintApplication={(app) => {
                setApplicationToPrint(app);
                setIsPrintTransferAppOpen(true);
              }}
            />
          )}

          {/* Tab 9: Transfer Manager — Saved Transfer Deeds (Uniform View File across all accounts) */}
          {activeTab === 'transfer-manager' && (
            <TransferManagerView
              currentUser={currentUser}
              transferApplications={isOfficer ? visibleTransferApps : transferApplications}
              installmentFiles={installmentFiles}
              cashFiles={cashFiles}
              initialSelectedAppId={selectedManagerAppId}
              initialStatusFilter={managerStatusFilter}
              onSelectAppId={setSelectedManagerAppId}
              onPrintApplication={(app) => {
                setApplicationToPrint(app);
                setIsPrintTransferAppOpen(true);
              }}
              onFinalizeTransfer={handleFinalizeTransferByManager}
              onUpdateScannedDocuments={handleUpdateScannedDocuments}
              onBackToSchedule={
                deedReturnTab
                  ? () => {
                      const target = deedReturnTab;
                      setSelectedManagerAppId(null);
                      setDeedReturnTab(null);
                      setActiveTab(target);
                    }
                  : isOfficer
                  ? () => {
                      setSelectedManagerAppId(null);
                      setActiveTab('transfer-schedule');
                    }
                  : undefined
              }
              backLabel={
                deedReturnTab === 'transfer-schedule' || isOfficer
                  ? 'Back to Schedule'
                  : deedReturnTab === 'files-list'
                  ? 'Back to Files List'
                  : deedReturnTab === 'dashboard'
                  ? 'Back to Dashboard'
                  : undefined
              }
              onCreateFileCertificate={handleOpenCertificateForApp}
            />
          )}

          {/* Tab 10: Auto-Generated File Certificates */}
          {activeTab === 'file-certificate' && (
            <NewFileCertificateView
              certificates={fileCertificates}
              initialCertificateId={selectedCertificateId}
              onBack={() =>
                setActiveTab(
                  certReturnTab || (currentUser.role === 'transfer_manager' ? 'transfer-manager' : 'files-list')
                )
              }
            />
          )}
        </main>
      </div>

      {/* WECHS MULTAN PHASE III POPUPS */}
      {/* 1. Schedule Transfer Slot Modal (Only Popup as requested) */}
      <ScheduleSlotModal
        isOpen={isScheduleSlotOpen}
        onClose={() => {
          setIsScheduleSlotOpen(false);
          setAppointmentToEdit(null);
        }}
        currentUser={currentUser}
        onAppointmentBooked={handleAppointmentBooked}
        editingAppointment={appointmentToEdit}
        onAppointmentUpdated={handleAppointmentUpdated}
      />

      {/* 2. Official Printable Transfer Deed Modal */}
      {applicationToPrint && (
        <PrintTransferApplicationModal
          isOpen={isPrintTransferAppOpen}
          onClose={() => {
            setIsPrintTransferAppOpen(false);
            setApplicationToPrint(null);
          }}
          application={applicationToPrint}
        />
      )}

      {/* 3. SMS Logs Modal */}
      <SMSLogsModal
        isOpen={isSMSLogsModalOpen}
        onClose={() => setIsSMSLogsModalOpen(false)}
        logs={smsLogs}
      />

      <QuickVerifyModal
        isOpen={isQuickVerifyOpen}
        onClose={() => setIsQuickVerifyOpen(false)}
        installmentFiles={installmentFiles}
        cashFiles={cashFiles}
        onSelectInstallmentFile={(file) => {
          setSelectedInstallmentFile(file);
          setActiveTab('files-list');
        }}
        onSelectCashFile={(file) => {
          setSelectedCashFile(file);
          setActiveTab('files-list');
        }}
      />
    </div>
  );
}
