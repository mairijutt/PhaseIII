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
  recordInstallmentPayment, 
  recordCashFilePayment, 
  transferInstallmentFile, 
  transferCashFile, 
  resetToInitialData,
  getAppointments,
  saveAppointments,
  getTransferApplications,
  saveTransferApplications,
  getUserSession,
  saveUserSession,
  formatPKR
} from './services/storageService';
import { getSMSLogs } from './services/smsService';
import { downloadLaravelHostingerZip, downloadMySQLDump } from './services/laravelGenerator';
import { 
  InstallmentFile, 
  CashFile, 
  ActiveTab, 
  Installment, 
  OwnerDetails,
  InstallmentCategory, 
  CashFileSite,
  TransferSlotAppointment,
  TransferApplication,
  UserSession,
  SMSLog
} from './types';

// Components
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { Dashboard } from './components/Dashboard';
import { InstallmentFilesList } from './components/InstallmentFilesList';
import { InstallmentFileDetail } from './components/InstallmentFileDetail';
import { InstallmentFileModal } from './components/InstallmentFileModal';
import { AddFileModal } from './components/AddFileModal';
import { CashFilesList } from './components/CashFilesList';
import { CashFileDetail } from './components/CashFileDetail';
import { CashFileModal } from './components/CashFileModal';
import { RecordPaymentModal } from './components/RecordPaymentModal';
import { RecordCashClearanceModal } from './components/RecordCashClearanceModal';
import { FileTransferModal } from './components/FileTransferModal';
import { PrintReceiptModal } from './components/PrintReceiptModal';
import { PrintLedgerModal } from './components/PrintLedgerModal';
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
import { FilesListView } from './components/views/FilesListView';
import { QuickFileVerifyView } from './components/views/QuickFileVerifyView';
import { SMSLogsView } from './components/views/SMSLogsView';
import { SettingsView } from './components/views/SettingsView';
import { UserManagementView } from './components/views/UserManagementView';
import { AddFileView } from './components/views/AddFileView';
import { TransferApplicationView } from './components/views/TransferApplicationView';
import { AuditLogsView } from './components/views/AuditLogsView';
import { LoginPage } from './components/auth/LoginPage';
import { 
  getStoredSession, 
  saveSession, 
  logout as authLogout, 
  canAccessTab 
} from './services/authService';

export default function App() {
  const [installmentFiles, setInstallmentFiles] = useState<InstallmentFile[]>([]);
  const [cashFiles, setCashFiles] = useState<CashFile[]>([]);
  const [appointments, setAppointments] = useState<TransferSlotAppointment[]>([]);
  const [transferApplications, setTransferApplications] = useState<TransferApplication[]>([]);
  const [smsLogs, setSmsLogs] = useState<SMSLog[]>([]);
  const [currentUser, setCurrentUser] = useState<UserSession | null>(getStoredSession());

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
  const [isTransferAppModalOpen, setIsTransferAppModalOpen] = useState<boolean>(false);
  const [activeAppointmentForApp, setActiveAppointmentForApp] = useState<TransferSlotAppointment | null>(null);
  const [isPrintTransferAppOpen, setIsPrintTransferAppOpen] = useState<boolean>(false);
  const [applicationToPrint, setApplicationToPrint] = useState<TransferApplication | null>(null);
  const [isSMSLogsModalOpen, setIsSMSLogsModalOpen] = useState<boolean>(false);

  // Add File initial category for AddFileView page
  const [initialAddFileType, setInitialAddFileType] = useState<'Installment' | 'Cash'>('Installment');

  // Standard File Modals
  const [isInstallmentModalOpen, setIsInstallmentModalOpen] = useState(false);
  const [installmentToEdit, setInstallmentToEdit] = useState<InstallmentFile | null>(null);

  const [isCashModalOpen, setIsCashModalOpen] = useState(false);
  const [cashToEdit, setCashToEdit] = useState<CashFile | null>(null);

  // Payment modal state
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [targetInstallmentFile, setTargetInstallmentFile] = useState<InstallmentFile | null>(null);
  const [targetInstallmentId, setTargetInstallmentId] = useState<string | undefined>(undefined);

  // Cash clearance modal state
  const [isCashClearanceModalOpen, setIsCashClearanceModalOpen] = useState(false);
  const [targetCashFile, setTargetCashFile] = useState<CashFile | null>(null);

  // Transfer modal state (manual transfer)
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [transferTargetFile, setTransferTargetFile] = useState<InstallmentFile | CashFile | null>(null);
  const [isTransferCash, setIsTransferCash] = useState(false);

  // Print modals
  const [isPrintReceiptOpen, setIsPrintReceiptOpen] = useState(false);
  const [printReceiptFile, setPrintReceiptFile] = useState<InstallmentFile | CashFile | null>(null);
  const [printReceiptInstallment, setPrintReceiptInstallment] = useState<Installment | undefined>(undefined);
  const [isPrintReceiptCash, setIsPrintReceiptCash] = useState(false);

  const [isPrintLedgerOpen, setIsPrintLedgerOpen] = useState(false);
  const [printLedgerFile, setPrintLedgerFile] = useState<InstallmentFile | null>(null);

  // Quick verify modal
  const [isQuickVerifyOpen, setIsQuickVerifyOpen] = useState(false);

  // Initialize data on mount
  useEffect(() => {
    setInstallmentFiles(getInstallmentFiles());
    setCashFiles(getCashFiles());
    setAppointments(getAppointments());
    setTransferApplications(getTransferApplications());
    setSmsLogs(getSMSLogs());
    const stored = getStoredSession();
    if (stored) {
      setCurrentUser(stored);
    }
  }, []);

  // Refresh SMS logs on modal open
  const handleOpenSMSLogs = () => {
    setSmsLogs(getSMSLogs());
    setIsSMSLogsModalOpen(true);
  };

  // Switch User Session (Super Admin, Admin, Transfer Officer Account 1..6)
  const handleSwitchUser = (newUser: UserSession) => {
    setCurrentUser(newUser);
    saveSession(newUser);
    saveUserSession(newUser);
  };

  // Logout session
  const handleLogout = () => {
    authLogout(currentUser);
    setCurrentUser(null);
  };

  // Role-guarded tab navigation
  const handleNavigateTab = (tab: ActiveTab) => {
    if (currentUser && !canAccessTab(currentUser.role, tab)) {
      alert(`Access Restricted: Your assigned role (${currentUser.role}) does not have permission to access the ${tab} module.`);
      return;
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

  // Open Add File Form as a PAGE (no popup as requested!)
  const handleOpenAddFilePage = (type: 'Installment' | 'Cash' = 'Installment') => {
    setInitialAddFileType(type);
    setSelectedInstallmentFile(null);
    setSelectedCashFile(null);
    setActiveTab('add-file');
  };

  // Start Transfer Application on Counter as a PAGE (no popup as requested!)
  const handleStartTransferApplication = (appointment?: TransferSlotAppointment) => {
    setActiveAppointmentForApp(appointment || null);
    setSelectedInstallmentFile(null);
    setSelectedCashFile(null);
    setActiveTab('transfer-application');
  };

  // Transfer Application Saved & Mutated
  const handleApplicationSaved = (app: TransferApplication, shouldPrint: boolean = false) => {
    const updatedApps = [app, ...transferApplications];
    setTransferApplications(updatedApps);
    saveTransferApplications(updatedApps);

    // If linked to an appointment, mark appointment as completed
    if (app.appointmentId) {
      const updatedApts = appointments.map((a) =>
        a.id === app.appointmentId ? { ...a, status: 'Completed' as const, transferApplicationId: app.id } : a
      );
      setAppointments(updatedApts);
      saveAppointments(updatedApts);
    }

    // Auto-update File Owner in system if file was matched
    if (app.matchedFileId) {
      const newOwnerObj: OwnerDetails = {
        fullName: app.buyerName,
        fatherOrHusbandName: app.buyerFatherOrHusband,
        cnic: app.buyerCnic,
        phone: app.buyerPhone,
        address: app.buyerAddress,
        city: 'Multan',
        nomineeName: app.buyerNomineeName,
        nomineeRelation: app.buyerNomineeRelation,
        nomineeCnic: app.buyerNomineeCnic,
        photoUrl: app.buyerPhotoUrl,
      };

      if (app.fileCategoryType === 'Installment') {
        transferInstallmentFile(app.matchedFileId, newOwnerObj, {
          transferFee: app.transferFeeAmount,
          affidavitNo: app.transferFeeVoucherNo,
          transferOfficer: app.transferOfficerName,
          remarks: `Transferred at Counter: ${app.counterName} under App #${app.applicationNo}`,
        });
        setInstallmentFiles(getInstallmentFiles());
      } else {
        transferCashFile(app.matchedFileId, newOwnerObj, {
          transferFee: app.transferFeeAmount,
          affidavitNo: app.transferFeeVoucherNo,
          transferOfficer: app.transferOfficerName,
          remarks: `Transferred at Counter: ${app.counterName} under App #${app.applicationNo}`,
        });
        setCashFiles(getCashFiles());
      }
    }

    // Open Print Deed view if requested
    if (shouldPrint) {
      setApplicationToPrint(app);
      setIsPrintTransferAppOpen(true);
    }
    setActiveTab('transfer-schedule');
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

  // Save Installment File
  const handleSaveInstallmentFile = (file: InstallmentFile) => {
    const existingIndex = installmentFiles.findIndex((f) => f.id === file.id);
    let updated: InstallmentFile[];
    if (existingIndex >= 0) {
      updated = [...installmentFiles];
      updated[existingIndex] = file;
    } else {
      updated = [file, ...installmentFiles];
    }
    setInstallmentFiles(updated);
    saveInstallmentFiles(updated);

    if (selectedInstallmentFile && selectedInstallmentFile.id === file.id) {
      setSelectedInstallmentFile(file);
    }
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

  // Save Cash File
  const handleSaveCashFile = (file: CashFile) => {
    const existingIndex = cashFiles.findIndex((f) => f.id === file.id);
    let updated: CashFile[];
    if (existingIndex >= 0) {
      updated = [...cashFiles];
      updated[existingIndex] = file;
    } else {
      updated = [file, ...cashFiles];
    }
    setCashFiles(updated);
    saveCashFiles(updated);

    if (selectedCashFile && selectedCashFile.id === file.id) {
      setSelectedCashFile(file);
    }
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

  // Record Installment Payment
  const handleRecordPayment = (
    fileId: string,
    installmentId: string,
    paymentDetails: any
  ) => {
    const updated = recordInstallmentPayment(fileId, installmentId, paymentDetails);
    if (updated) {
      const allUpdated = installmentFiles.map((f) => (f.id === fileId ? updated : f));
      setInstallmentFiles(allUpdated);
      if (selectedInstallmentFile?.id === fileId) {
        setSelectedInstallmentFile(updated);
      }

      const paidInst = updated.installments.find((i) => i.id === installmentId);
      if (paidInst) {
        setPrintReceiptFile(updated);
        setPrintReceiptInstallment(paidInst);
        setIsPrintReceiptCash(false);
        setIsPrintReceiptOpen(true);
      }
    }
  };

  // Record Cash Balance Clearance
  const handleRecordCashClearance = (
    fileId: string,
    amount: number,
    details: any
  ) => {
    const updated = recordCashFilePayment(fileId, amount, details);
    if (updated) {
      const allUpdated = cashFiles.map((f) => (f.id === fileId ? updated : f));
      setCashFiles(allUpdated);
      if (selectedCashFile?.id === fileId) {
        setSelectedCashFile(updated);
      }

      setPrintReceiptFile(updated);
      setIsPrintReceiptCash(true);
      setIsPrintReceiptOpen(true);
    }
  };

  // Handle Manual Transfer
  const handleExecuteTransfer = (
    fileId: string,
    newOwner: OwnerDetails,
    transferData: any
  ) => {
    if (isTransferCash) {
      const updated = transferCashFile(fileId, newOwner, transferData);
      if (updated) {
        const allUpdated = cashFiles.map((f) => (f.id === fileId ? updated : f));
        setCashFiles(allUpdated);
        if (selectedCashFile?.id === fileId) {
          setSelectedCashFile(updated);
        }
      }
    } else {
      const updated = transferInstallmentFile(fileId, newOwner, transferData);
      if (updated) {
        const allUpdated = installmentFiles.map((f) => (f.id === fileId ? updated : f));
        setInstallmentFiles(allUpdated);
        if (selectedInstallmentFile?.id === fileId) {
          setSelectedInstallmentFile(updated);
        }
      }
    }
  };

  // Reset to initial demo data
  const handleResetData = () => {
    const { installmentFiles: inst, cashFiles: csh } = resetToInitialData();
    setInstallmentFiles(inst);
    setCashFiles(csh);
    setAppointments(getAppointments());
    setTransferApplications(getTransferApplications());
    setSmsLogs(getSMSLogs());
    setSelectedInstallmentFile(null);
    setSelectedCashFile(null);
    setActiveTab('dashboard');
  };

  // Import data
  const handleImportData = (data: any) => {
    if (data.installmentFiles) setInstallmentFiles(data.installmentFiles);
    if (data.cashFiles) setCashFiles(data.cashFiles);
    if (data.appointments) setAppointments(data.appointments);
    if (data.transferApplications) setTransferApplications(data.transferApplications);
  };

  const totalTransfersCount = transferApplications.length +
    installmentFiles.reduce((acc, f) => acc + (f.transferHistory?.length || 0), 0) +
    cashFiles.reduce((acc, f) => acc + (f.transferHistory?.length || 0), 0);

  // If not logged in, render dedicated modern LoginPage
  if (!currentUser) {
    return (
      <LoginPage
        onLoginSuccess={(session) => {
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
      />

      {/* 2. Main Content Layout Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out ${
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
              onScheduleSlot={() => setIsScheduleSlotOpen(true)}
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
              onNavigateToAppointments={() => setActiveTab('transfer-schedule')}
              onDownloadHostingerZip={() => downloadLaravelHostingerZip(installmentFiles, cashFiles)}
            />
          )}

          {/* Tab 2: Transfer Schedule */}
          {activeTab === 'transfer-schedule' && (
            <TransferSlotsList
              appointments={visibleAppointments}
              currentUser={currentUser}
              onScheduleNewSlot={() => setIsScheduleSlotOpen(true)}
              onStartTransferApplication={handleStartTransferApplication}
              onViewApplication={(appId) => {
                const found = transferApplications.find((a) => a.id === appId);
                if (found) {
                  setApplicationToPrint(found);
                  setIsPrintTransferAppOpen(true);
                }
              }}
            />
          )}

          {/* Tab 3: Files list (Installment, Cash, and Executed Deeds) */}
          {activeTab === 'files-list' && (
            <>
              {selectedInstallmentFile ? (
                <InstallmentFileDetail
                  file={selectedInstallmentFile}
                  onBack={() => setSelectedInstallmentFile(null)}
                  onEdit={() => {
                    setInstallmentToEdit(selectedInstallmentFile);
                    setIsInstallmentModalOpen(true);
                  }}
                  onPayInstallment={(instId) => {
                    setTargetInstallmentFile(selectedInstallmentFile);
                    setTargetInstallmentId(instId);
                    setIsPaymentModalOpen(true);
                  }}
                  onTransferFile={() => {
                    setTransferTargetFile(selectedInstallmentFile);
                    setIsTransferCash(false);
                    setIsTransferModalOpen(true);
                  }}
                  onPrintReceipt={(installment) => {
                    setPrintReceiptFile(selectedInstallmentFile);
                    setPrintReceiptInstallment(installment);
                    setIsPrintReceiptCash(false);
                    setIsPrintReceiptOpen(true);
                  }}
                  onPrintLedger={() => {
                    setPrintLedgerFile(selectedInstallmentFile);
                    setIsPrintLedgerOpen(true);
                  }}
                />
              ) : selectedCashFile ? (
                <CashFileDetail
                  file={selectedCashFile}
                  onBack={() => setSelectedCashFile(null)}
                  onEdit={() => {
                    setCashToEdit(selectedCashFile);
                    setIsCashModalOpen(true);
                  }}
                  onRecordCashPayment={() => {
                    setTargetCashFile(selectedCashFile);
                    setIsCashClearanceModalOpen(true);
                  }}
                  onTransferFile={() => {
                    setTransferTargetFile(selectedCashFile);
                    setIsTransferCash(true);
                    setIsTransferModalOpen(true);
                  }}
                  onPrintCashReceipt={() => {
                    setPrintReceiptFile(selectedCashFile);
                    setIsPrintReceiptCash(true);
                    setIsPrintReceiptOpen(true);
                  }}
                />
              ) : (
                <FilesListView
                  currentUser={currentUser}
                  installmentFiles={installmentFiles}
                  cashFiles={cashFiles}
                  transferApplications={transferApplications}
                  onSelectInstallmentFile={(file) => setSelectedInstallmentFile(file)}
                  onSelectCashFile={(file) => setSelectedCashFile(file)}
                  onAddNewFile={() => handleOpenAddFilePage('Installment')}
                  onNewInstallmentFile={() => handleOpenAddFilePage('Installment')}
                  onNewCashFile={() => handleOpenAddFilePage('Cash')}
                  onRecordInstallmentPayment={(file) => {
                    setTargetInstallmentFile(file);
                    setTargetInstallmentId(undefined);
                    setIsPaymentModalOpen(true);
                  }}
                  onRecordCashPayment={(file) => {
                    setTargetCashFile(file);
                    setIsCashClearanceModalOpen(true);
                  }}
                  onTransferInstallmentFile={(file) => {
                    handleStartTransferApplication({
                      id: `apt-direct-${Date.now()}`,
                      tokenNumber: `DIR-${Math.floor(100 + Math.random() * 900)}`,
                      accountId: currentUser.accountId || 'account1',
                      accountName: 'Account 1 (Counter 1)',
                      officerName: currentUser.name,
                      slotDate: new Date().toISOString().split('T')[0],
                      slotTime: '10:00 AM',
                      buyerName: '',
                      buyerPhone: '',
                      sellerName: file.currentOwner.fullName,
                      sellerPhone: file.currentOwner.phone,
                      fileCategoryHint: 'Installment',
                      fileNoHint: file.fileNo,
                      status: 'Scheduled',
                      smsNotificationSent: true,
                      createdAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString(),
                    });
                  }}
                  onTransferCashFile={(file) => {
                    handleStartTransferApplication({
                      id: `apt-direct-${Date.now()}`,
                      tokenNumber: `DIR-${Math.floor(100 + Math.random() * 900)}`,
                      accountId: currentUser.accountId || 'account1',
                      accountName: 'Account 1 (Counter 1)',
                      officerName: currentUser.name,
                      slotDate: new Date().toISOString().split('T')[0],
                      slotTime: '10:00 AM',
                      buyerName: '',
                      buyerPhone: '',
                      sellerName: file.currentOwner.fullName,
                      sellerPhone: file.currentOwner.phone,
                      fileCategoryHint: 'Cash',
                      fileNoHint: file.fileNo,
                      status: 'Scheduled',
                      smsNotificationSent: true,
                      createdAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString(),
                    });
                  }}
                  onPrintInstallmentLedger={(file) => {
                    setPrintLedgerFile(file);
                    setIsPrintLedgerOpen(true);
                  }}
                  onPrintTransferApp={(app) => {
                    setApplicationToPrint(app);
                    setIsPrintTransferAppOpen(true);
                  }}
                  onStartDirectTransfer={() => handleStartTransferApplication()}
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
              onStartTransferWithFile={(file, type) => {
                if (type === 'Installment') {
                  const instFile = file as InstallmentFile;
                  handleStartTransferApplication({
                    id: `apt-quick-${Date.now()}`,
                    tokenNumber: `DIR-${Math.floor(100 + Math.random() * 900)}`,
                    accountId: currentUser.accountId || 'account1',
                    accountName: 'Account 1 (Counter 1)',
                    officerName: currentUser.name,
                    slotDate: new Date().toISOString().split('T')[0],
                    slotTime: '11:00 AM',
                    buyerName: '',
                    buyerPhone: '',
                    sellerName: instFile.currentOwner.fullName,
                    sellerPhone: instFile.currentOwner.phone,
                    fileCategoryHint: 'Installment',
                    fileNoHint: instFile.fileNo,
                    status: 'Scheduled',
                    smsNotificationSent: true,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                  });
                } else {
                  const cashF = file as CashFile;
                  handleStartTransferApplication({
                    id: `apt-quick-${Date.now()}`,
                    tokenNumber: `DIR-${Math.floor(100 + Math.random() * 900)}`,
                    accountId: currentUser.accountId || 'account1',
                    accountName: 'Account 1 (Counter 1)',
                    officerName: currentUser.name,
                    slotDate: new Date().toISOString().split('T')[0],
                    slotTime: '11:00 AM',
                    buyerName: '',
                    buyerPhone: '',
                    sellerName: cashF.currentOwner.fullName,
                    sellerPhone: cashF.currentOwner.phone,
                    fileCategoryHint: 'Cash',
                    fileNoHint: cashF.fileNo,
                    status: 'Scheduled',
                    smsNotificationSent: true,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                  });
                }
              }}
              onPrintLedger={(file) => {
                setPrintLedgerFile(file);
                setIsPrintLedgerOpen(true);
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
              onResetData={handleResetData}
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
              installmentFiles={installmentFiles}
              cashFiles={cashFiles}
              onBack={() => {
                setActiveAppointmentForApp(null);
                setActiveTab('transfer-schedule');
              }}
              onApplicationSaved={handleApplicationSaved}
            />
          )}
        </main>
      </div>

      {/* WECHS MULTAN PHASE III POPUPS */}
      {/* 1. Schedule Transfer Slot Modal (Only Popup as requested) */}
      <ScheduleSlotModal
        isOpen={isScheduleSlotOpen}
        onClose={() => setIsScheduleSlotOpen(false)}
        currentUser={currentUser}
        onAppointmentBooked={handleAppointmentBooked}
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

      <InstallmentFileModal
        isOpen={isInstallmentModalOpen}
        onClose={() => {
          setIsInstallmentModalOpen(false);
          setInstallmentToEdit(null);
        }}
        onSave={handleSaveInstallmentFile}
        initialFile={installmentToEdit}
      />

      <CashFileModal
        isOpen={isCashModalOpen}
        onClose={() => {
          setIsCashModalOpen(false);
          setCashToEdit(null);
        }}
        onSave={handleSaveCashFile}
        initialFile={cashToEdit}
      />

      {targetInstallmentFile && (
        <RecordPaymentModal
          isOpen={isPaymentModalOpen}
          onClose={() => {
            setIsPaymentModalOpen(false);
            setTargetInstallmentFile(null);
            setTargetInstallmentId(undefined);
          }}
          file={targetInstallmentFile}
          installmentId={targetInstallmentId}
          onRecord={handleRecordPayment}
        />
      )}

      {targetCashFile && (
        <RecordCashClearanceModal
          isOpen={isCashClearanceModalOpen}
          onClose={() => {
            setIsCashClearanceModalOpen(false);
            setTargetCashFile(null);
          }}
          file={targetCashFile}
          onRecord={handleRecordCashClearance}
        />
      )}

      {transferTargetFile && (
        <FileTransferModal
          isOpen={isTransferModalOpen}
          onClose={() => {
            setIsTransferModalOpen(false);
            setTransferTargetFile(null);
          }}
          file={transferTargetFile}
          isCashFile={isTransferCash}
          onTransfer={handleExecuteTransfer}
        />
      )}

      {printReceiptFile && (
        <PrintReceiptModal
          isOpen={isPrintReceiptOpen}
          onClose={() => {
            setIsPrintReceiptOpen(false);
            setPrintReceiptFile(null);
            setPrintReceiptInstallment(undefined);
          }}
          file={printReceiptFile}
          installment={printReceiptInstallment}
          isCashFile={isPrintReceiptCash}
        />
      )}

      {printLedgerFile && (
        <PrintLedgerModal
          isOpen={isPrintLedgerOpen}
          onClose={() => {
            setIsPrintLedgerOpen(false);
            setPrintLedgerFile(null);
          }}
          file={printLedgerFile}
        />
      )}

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
