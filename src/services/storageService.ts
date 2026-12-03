import {
  InstallmentFile,
  CashFile,
  Installment,
  FileTransferRecord,
  OwnerDetails,
  PLOT_SIZE_CONFIG,
  PlotSize,
  SMSLog,
  AuditLog,
  SystemUser,
} from '../types';
import { INITIAL_INSTALLMENT_FILES, INITIAL_CASH_FILES } from '../data/initialData';
import { getSMSLogs, saveSMSLogs, getSMSConfig, saveSMSConfig, SMSGatewayConfig } from './smsService';
import { getAuditLogs, saveAuditLogs, INITIAL_AUDIT_LOGS } from './auditService';
import { getSystemUsers, saveSystemUsers } from './authService';

const STORAGE_KEYS = {
  INSTALLMENT_FILES: 'pakestate_installment_files_v1',
  CASH_FILES: 'pakestate_cash_files_v1',
};

export const getInstallmentFiles = (): InstallmentFile[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.INSTALLMENT_FILES);
    if (!raw) {
      saveInstallmentFiles(INITIAL_INSTALLMENT_FILES);
      return INITIAL_INSTALLMENT_FILES;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading installment files:', err);
    return INITIAL_INSTALLMENT_FILES;
  }
};

export const saveInstallmentFiles = (files: InstallmentFile[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.INSTALLMENT_FILES, JSON.stringify(files));
  } catch (err) {
    console.error('Error saving installment files:', err);
  }
};

export const getCashFiles = (): CashFile[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CASH_FILES);
    if (!raw) {
      saveCashFiles(INITIAL_CASH_FILES);
      return INITIAL_CASH_FILES;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading cash files:', err);
    return INITIAL_CASH_FILES;
  }
};

export const saveCashFiles = (files: CashFile[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.CASH_FILES, JSON.stringify(files));
  } catch (err) {
    console.error('Error saving cash files:', err);
  }
};

export const resetToInitialData = (): { installmentFiles: InstallmentFile[]; cashFiles: CashFile[] } => {
  saveInstallmentFiles(INITIAL_INSTALLMENT_FILES);
  saveCashFiles(INITIAL_CASH_FILES);
  saveAppointments(INITIAL_APPOINTMENTS);
  saveTransferApplications(INITIAL_TRANSFER_APPLICATIONS);
  saveSMSLogs([]);
  saveAuditLogs(INITIAL_AUDIT_LOGS);
  try {
    localStorage.removeItem(WECHS_KEYS.FILE_CERTIFICATES);
  } catch {
    // ignore storage errors
  }
  return { installmentFiles: INITIAL_INSTALLMENT_FILES, cashFiles: INITIAL_CASH_FILES };
};

export const recordInstallmentPayment = (
  fileId: string,
  installmentId: string,
  paymentDetails: {
    amountPaid: number;
    paymentMethod: 'Cash' | 'Bank Pay Order' | 'Online Transfer' | 'Cheque';
    bankName?: string;
    receiptNo: string;
    transactionRef?: string;
    paidDate: string;
    surcharge?: number;
    remarks?: string;
  }
): InstallmentFile | null => {
  const files = getInstallmentFiles();
  const fileIndex = files.findIndex((f) => f.id === fileId);
  if (fileIndex === -1) return null;

  const targetFile = files[fileIndex];
  const updatedInstallments = targetFile.installments.map((inst) => {
    if (inst.id === installmentId) {
      const newPaid = (inst.amountPaid || 0) + paymentDetails.amountPaid;
      const isFull = newPaid >= inst.amountDue;
      return {
        ...inst,
        amountPaid: newPaid,
        status: isFull ? ('Paid' as const) : ('Partial' as const),
        paidDate: paymentDetails.paidDate,
        paymentMethod: paymentDetails.paymentMethod,
        bankName: paymentDetails.bankName,
        receiptNo: paymentDetails.receiptNo,
        transactionRef: paymentDetails.transactionRef,
        surcharge: paymentDetails.surcharge || inst.surcharge || 0,
        remarks: paymentDetails.remarks || inst.remarks,
      };
    }
    return inst;
  });

  // Check if all installments are fully paid
  const allPaid = updatedInstallments.every((inst) => inst.amountPaid >= inst.amountDue);

  const updatedFile: InstallmentFile = {
    ...targetFile,
    installments: updatedInstallments,
    status: allPaid ? 'Complete' : targetFile.status,
    updatedAt: new Date().toISOString(),
  };

  files[fileIndex] = updatedFile;
  saveInstallmentFiles(files);
  return updatedFile;
};

export const recordCashFilePayment = (
  fileId: string,
  paymentAmount: number,
  details: {
    receiptNo: string;
    paymentMethod: 'Cash' | 'Bank Pay Order' | 'Cross Cheque' | 'Wire Transfer';
    bankReference?: string;
    clearanceDate: string;
  }
): CashFile | null => {
  const files = getCashFiles();
  const fileIndex = files.findIndex((f) => f.id === fileId);
  if (fileIndex === -1) return null;

  const targetFile = files[fileIndex];
  const newPaid = targetFile.tokenOrBayanaPaid + paymentAmount;
  const newRemaining = Math.max(0, targetFile.totalCashPrice - newPaid);

  const updatedFile: CashFile = {
    ...targetFile,
    tokenOrBayanaPaid: newPaid,
    remainingCashPayable: newRemaining,
    receiptNo: details.receiptNo || targetFile.receiptNo,
    paymentMethod: details.paymentMethod,
    bankReference: details.bankReference || targetFile.bankReference,
    paymentClearanceDate: newRemaining === 0 ? details.clearanceDate : targetFile.paymentClearanceDate,
    status: newRemaining === 0 ? 'Complete' : targetFile.status,
    updatedAt: new Date().toISOString(),
  };

  files[fileIndex] = updatedFile;
  saveCashFiles(files);
  return updatedFile;
};

export const transferInstallmentFile = (
  fileId: string,
  newOwner: OwnerDetails,
  transferData: {
    transferFee: number;
    affidavitNo: string;
    transferOfficer: string;
    remarks?: string;
  }
): InstallmentFile | null => {
  const files = getInstallmentFiles();
  const fileIndex = files.findIndex((f) => f.id === fileId);
  if (fileIndex === -1) return null;

  const target = files[fileIndex];
  const transferRecord: FileTransferRecord = {
    id: `trn-${Date.now()}`,
    transferDate: new Date().toISOString().split('T')[0],
    transferNo: `TRF-${Math.floor(100000 + Math.random() * 900000)}`,
    previousOwner: { ...target.currentOwner },
    newOwner,
    transferFee: transferData.transferFee,
    affidavitNo: transferData.affidavitNo,
    transferOfficer: transferData.transferOfficer,
    status: 'Completed',
    remarks: transferData.remarks,
  };

  const updatedFile: InstallmentFile = {
    ...target,
    currentOwner: newOwner,
    status: 'Transferred',
    transferHistory: [transferRecord, ...(target.transferHistory || [])],
    updatedAt: new Date().toISOString(),
  };

  files[fileIndex] = updatedFile;
  saveInstallmentFiles(files);

  // Auto-generate File Certificate for this respective file
  const sizeInfo = PLOT_SIZE_CONFIG[target.size];
  const issueDate = transferRecord.transferDate;
  const certs = getFileCertificates();
  const autoCert: FileCertificateRecord = {
    id: `cert-${transferRecord.id}`,
    certificateNo: `WECHS-CERT-${issueDate.slice(0, 4)}-${String(Math.floor(1000 + Math.random() * 9000))}`,
    issueDate,
    applicationNo: transferRecord.transferNo,
    fileCategoryType: 'Installment',
    fileNo: target.fileNo,
    membershipNo: target.membershipNo || `MS-${target.fileNo}`,
    quotaOrSite: target.category,
    sizeOrMauza: `${target.size} (${sizeInfo?.title || ''})`,
    dimensionsOrBlock: sizeInfo?.typicalDimensions || '',
    buyerName: newOwner.fullName,
    buyerFatherOrHusband: newOwner.fatherOrHusbandName || '',
    buyerCnic: newOwner.cnic || '',
    buyerPhone: newOwner.phone || '',
    buyerAddress: newOwner.address || '',
    buyerPhotoUrl: newOwner.photoUrl,
    buyerNomineeName: newOwner.nomineeName || '',
    buyerNomineeRelation: newOwner.nomineeRelation || 'Wife',
    buyerNomineeCnic: newOwner.nomineeCnic,
    sellerName: target.currentOwner.fullName,
    transferDate: issueDate,
    authorizedBy: 'Transfer Manager / Secretary, W.E.C.H.S. Multan Phase III',
    remarks: `Automatically issued upon transfer ${transferRecord.transferNo} of File ${target.fileNo} to ${newOwner.fullName}.`,
    createdAt: new Date().toISOString(),
    createdBy: transferData.transferOfficer || 'System Auto-Issued',
  };
  saveFileCertificates([autoCert, ...certs]);

  return updatedFile;
};

export const transferCashFile = (
  fileId: string,
  newOwner: OwnerDetails,
  transferData: {
    transferFee: number;
    affidavitNo: string;
    transferOfficer: string;
    remarks?: string;
  }
): CashFile | null => {
  const files = getCashFiles();
  const fileIndex = files.findIndex((f) => f.id === fileId);
  if (fileIndex === -1) return null;

  const target = files[fileIndex];
  const transferRecord: FileTransferRecord = {
    id: `trn-cash-${Date.now()}`,
    transferDate: new Date().toISOString().split('T')[0],
    transferNo: `TRF-CSH-${Math.floor(100000 + Math.random() * 900000)}`,
    previousOwner: { ...target.currentOwner },
    newOwner,
    transferFee: transferData.transferFee,
    affidavitNo: transferData.affidavitNo,
    transferOfficer: transferData.transferOfficer,
    status: 'Completed',
    remarks: transferData.remarks,
  };

  const updatedFile: CashFile = {
    ...target,
    currentOwner: newOwner,
    status: 'Transferred',
    transferHistory: [transferRecord, ...(target.transferHistory || [])],
    updatedAt: new Date().toISOString(),
  };

  files[fileIndex] = updatedFile;
  saveCashFiles(files);

  // Auto-generate File Certificate for this respective Cash file
  const issueDate = transferRecord.transferDate;
  const certs = getFileCertificates();
  const autoCert: FileCertificateRecord = {
    id: `cert-${transferRecord.id}`,
    certificateNo: `WECHS-CERT-${issueDate.slice(0, 4)}-${String(Math.floor(1000 + Math.random() * 9000))}`,
    issueDate,
    applicationNo: transferRecord.transferNo,
    fileCategoryType: 'Cash',
    fileNo: target.fileNo,
    membershipNo: target.receiptNo || target.fileNo,
    quotaOrSite: target.site,
    sizeOrMauza: target.mozajat || 'Mauza Bosan',
    dimensionsOrBlock: target.khasraNo ? `Khasra ${target.khasraNo}` : 'As per Site Plan',
    buyerName: newOwner.fullName,
    buyerFatherOrHusband: newOwner.fatherOrHusbandName || '',
    buyerCnic: newOwner.cnic || '',
    buyerPhone: newOwner.phone || '',
    buyerAddress: newOwner.address || '',
    buyerPhotoUrl: newOwner.photoUrl,
    buyerNomineeName: newOwner.nomineeName || '',
    buyerNomineeRelation: newOwner.nomineeRelation || 'Wife',
    buyerNomineeCnic: newOwner.nomineeCnic,
    sellerName: target.currentOwner.fullName,
    transferDate: issueDate,
    authorizedBy: 'Transfer Manager / Secretary, W.E.C.H.S. Multan Phase III',
    remarks: `Automatically issued upon transfer ${transferRecord.transferNo} of Cash File ${target.fileNo} to ${newOwner.fullName}.`,
    createdAt: new Date().toISOString(),
    createdBy: transferData.transferOfficer || 'System Auto-Issued',
  };
  saveFileCertificates([autoCert, ...certs]);

  return updatedFile;
};

export const formatPKR = (amount: number): string => {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0,
  }).format(amount).replace('PKR', 'Rs.');
};

// ==========================================
// WECHS MULTAN PHASE III STORAGE EXTENSIONS
// ==========================================

const WECHS_KEYS = {
  APPOINTMENTS: 'wechs_appointments_v1',
  TRANSFER_APPLICATIONS: 'wechs_transfer_applications_v1',
  USER_SESSION: 'wechs_user_session_v1',
  FILE_CERTIFICATES: 'wechs_file_certificates_v1',
};

import { TransferSlotAppointment, TransferApplication, UserSession, FileCertificateRecord } from '../types';
import { INITIAL_APPOINTMENTS, INITIAL_TRANSFER_APPLICATIONS } from '../data/initialData';

const REMOVED_ACCOUNT_IDS = new Set(['account3', 'account4', 'account5', 'account6']);

export const getAppointments = (): TransferSlotAppointment[] => {
  try {
    const raw = localStorage.getItem(WECHS_KEYS.APPOINTMENTS);
    if (!raw) {
      saveAppointments(INITIAL_APPOINTMENTS);
      return INITIAL_APPOINTMENTS;
    }
    const parsed: TransferSlotAppointment[] = JSON.parse(raw);
    const needsMigration = parsed.some((a) => REMOVED_ACCOUNT_IDS.has(a.accountId));
    if (needsMigration) {
      const migrated = parsed.map((a) =>
        REMOVED_ACCOUNT_IDS.has(a.accountId)
          ? {
              ...a,
              accountId: 'account2',
              accountName: 'Account 2 (Counter B - Desk 2)',
              officerName: 'Rana Naveed Akhtar',
            }
          : a
      );
      saveAppointments(migrated);
      return migrated;
    }
    return parsed;
  } catch (err) {
    console.error('Error reading appointments:', err);
    return INITIAL_APPOINTMENTS;
  }
};

export const saveAppointments = (appointments: TransferSlotAppointment[]): void => {
  try {
    localStorage.setItem(WECHS_KEYS.APPOINTMENTS, JSON.stringify(appointments));
  } catch (err) {
    console.error('Error saving appointments:', err);
  }
};

export const getTransferApplications = (): TransferApplication[] => {
  try {
    const raw = localStorage.getItem(WECHS_KEYS.TRANSFER_APPLICATIONS);
    if (!raw) {
      saveTransferApplications(INITIAL_TRANSFER_APPLICATIONS);
      return INITIAL_TRANSFER_APPLICATIONS;
    }
    const parsed: TransferApplication[] = JSON.parse(raw);
    const needsMigration = parsed.some((a) => REMOVED_ACCOUNT_IDS.has(a.accountId));
    if (needsMigration) {
      const migrated = parsed.map((a) =>
        REMOVED_ACCOUNT_IDS.has(a.accountId)
          ? {
              ...a,
              accountId: 'account2',
              counterName: 'Counter B - Desk 2',
              transferOfficerName: 'Rana Naveed Akhtar',
            }
          : a
      );
      saveTransferApplications(migrated);
      return migrated;
    }
    return parsed;
  } catch (err) {
    console.error('Error reading transfer applications:', err);
    return INITIAL_TRANSFER_APPLICATIONS;
  }
};

export const saveTransferApplications = (apps: TransferApplication[]): void => {
  try {
    localStorage.setItem(WECHS_KEYS.TRANSFER_APPLICATIONS, JSON.stringify(apps));
  } catch (err) {
    console.error('Error saving transfer applications:', err);
  }
};

export const getFileCertificates = (): FileCertificateRecord[] => {
  try {
    const raw = localStorage.getItem(WECHS_KEYS.FILE_CERTIFICATES);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading file certificates:', err);
    return [];
  }
};

export const saveFileCertificates = (certs: FileCertificateRecord[]): void => {
  try {
    localStorage.setItem(WECHS_KEYS.FILE_CERTIFICATES, JSON.stringify(certs));
  } catch (err) {
    console.error('Error saving file certificates:', err);
  }
};

// User Session Switcher (Super Admin, Admin, Transfer Officer Account 1 & 2)
export const getDefaultSession = (): UserSession => {
  return {
    id: 'user-super-admin',
    username: 'superadmin',
    email: 'admin@wechs.multan.pk',
    name: 'Chaudhary Umair (Director General)',
    role: 'super_admin',
    accountLabel: 'Super Admin Access',
    token: 'WECHS-AUTH-INIT-001',
    loginTime: '2026-11-06T08:00:00Z',
  };
};

export const getUserSession = (): UserSession => {
  try {
    const raw = localStorage.getItem(WECHS_KEYS.USER_SESSION);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading user session:', err);
  }
  return getDefaultSession();
};

export const saveUserSession = (session: UserSession): void => {
  try {
    localStorage.setItem(WECHS_KEYS.USER_SESSION, JSON.stringify(session));
  } catch (err) {
    console.error('Error saving user session:', err);
  }
};

// Helper: Auto-match Seller Details from registered files
export const findRegisteredFileByFileNo = (
  fileNoQuery: string,
  categoryType: 'Installment' | 'Cash'
): { found: boolean; file?: InstallmentFile | CashFile; seller?: OwnerDetails } => {
  const clean = fileNoQuery.trim().toLowerCase();
  if (!clean) return { found: false };

  if (categoryType === 'Installment') {
    const files = getInstallmentFiles();
    const match = files.find(
      (f) => f.fileNo.toLowerCase() === clean || f.membershipNo?.toLowerCase() === clean
    );
    if (match) {
      return { found: true, file: match, seller: match.currentOwner };
    }
  } else {
    const files = getCashFiles();
    const match = files.find((f) => f.fileNo.toLowerCase() === clean);
    if (match) {
      return { found: true, file: match, seller: match.currentOwner };
    }
  }

  return { found: false };
};

// ==========================================
// AUTO-FILE CREATION & AUTO-CERTIFICATE SYNC
// ==========================================

const buildOwnerFromSeller = (app: TransferApplication): OwnerDetails => ({
  fullName: app.sellerName || 'Previous Owner',
  fatherOrHusbandName: app.sellerFatherOrHusband || '',
  cnic: app.sellerCnic || '',
  phone: app.sellerPhone || '',
  address: app.sellerAddress || '',
  city: 'Multan',
  nomineeName: 'N/A',
  nomineeRelation: 'Self',
  photoUrl: app.sellerPhotoUrl,
});

const buildOwnerFromBuyer = (app: TransferApplication): OwnerDetails => ({
  fullName: app.buyerName,
  fatherOrHusbandName: app.buyerFatherOrHusband || '',
  cnic: app.buyerCnic || '',
  phone: app.buyerPhone || '',
  address: app.buyerAddress || '',
  city: 'Multan',
  nomineeName: app.buyerNomineeName || '',
  nomineeRelation: app.buyerNomineeRelation || 'Wife',
  nomineeCnic: app.buyerNomineeCnic,
  photoUrl: app.buyerPhotoUrl,
});

const buildTransferRecordFromApp = (app: TransferApplication): FileTransferRecord => {
  const transferDate =
    (app.managerFinalizedAt ? app.managerFinalizedAt.split('T')[0] : '') ||
    app.applicationDate ||
    new Date().toISOString().split('T')[0];

  return {
    id: `trn-${app.id}`,
    transferDate,
    transferNo: `TRF-${app.applicationNo.replace(/[^A-Z0-9]/gi, '').slice(-8) || Date.now()}`,
    previousOwner: buildOwnerFromSeller(app),
    newOwner: buildOwnerFromBuyer(app),
    transferFee: app.transferFeeAmount || 10000,
    affidavitNo: app.transferFeeVoucherNo || app.applicationNo,
    transferOfficer: app.transferOfficerName || 'Transfer Officer',
    status: 'Completed',
    remarks: `Completed by ${app.managerFinalizedBy || 'Transfer Manager'} • Deed #${app.applicationNo} • ${
      app.scannedDocuments?.length || 0
    } Scanned Doc(s)`,
  };
};

const createAutoCertificateFromApp = (
  app: TransferApplication,
  membershipNo?: string
): FileCertificateRecord => {
  const isInst = app.fileCategoryType === 'Installment';
  const fileNo =
    (isInst ? app.installmentFileNo : app.cashFileNo) || app.applicationNo;
  const plotSize = (app.installmentPlotSize || 'A20') as PlotSize;
  const sizeInfo = PLOT_SIZE_CONFIG[plotSize];
  const issueDate =
    (app.managerFinalizedAt ? app.managerFinalizedAt.split('T')[0] : '') ||
    new Date().toISOString().split('T')[0];

  const cleanSuffix = app.applicationNo.replace(/[^0-9]/g, '').slice(-4) ||
    String(Math.floor(1000 + Math.random() * 9000));

  return {
    id: `cert-${app.id}`,
    certificateNo: `WECHS-CERT-${issueDate.slice(0, 4)}-${cleanSuffix}`,
    issueDate,
    applicationNo: app.applicationNo,
    fileCategoryType: app.fileCategoryType,
    fileNo,
    membershipNo: membershipNo || `MS-${fileNo}`,
    quotaOrSite: (isInst ? app.installmentCategory : app.cashSite) || (isInst ? 'Wapda' : 'Bosan Road'),
    sizeOrMauza: isInst
      ? `${plotSize} (${sizeInfo?.title || ''})`
      : app.cashMozajat || 'Mauza Bosan',
    dimensionsOrBlock: isInst ? sizeInfo?.typicalDimensions || '' : 'As per Site Plan',
    buyerName: app.buyerName,
    buyerFatherOrHusband: app.buyerFatherOrHusband || '',
    buyerCnic: app.buyerCnic || '',
    buyerPhone: app.buyerPhone || '',
    buyerAddress: app.buyerAddress || '',
    buyerPhotoUrl: app.buyerPhotoUrl,
    buyerNomineeName: app.buyerNomineeName || '',
    buyerNomineeRelation: app.buyerNomineeRelation || 'Wife',
    buyerNomineeCnic: app.buyerNomineeCnic,
    sellerName: app.sellerName,
    transferDate: app.applicationDate || issueDate,
    authorizedBy: 'Transfer Manager / Secretary, W.E.C.H.S. Multan Phase III',
    remarks: `Automatically issued upon completion of Transfer Deed #${app.applicationNo}. Certified that ${app.buyerName} is the lawful registered allottee of File ${fileNo} in W.E.C.H.S. Multan Phase III records.`,
    createdAt: app.managerFinalizedAt || new Date().toISOString(),
    createdBy: app.managerFinalizedBy || 'System Auto-Issued',
  };
};

export const syncCompletedTransferRecord = (app: TransferApplication): {
  installmentFiles: InstallmentFile[];
  cashFiles: CashFile[];
  certificates: FileCertificateRecord[];
  matchedFileId: string;
  certificate: FileCertificateRecord;
  createdNewFile: boolean;
} => {
  const now = new Date().toISOString();
  const isInst = app.fileCategoryType === 'Installment';
  const fileNoQuery = (isInst ? app.installmentFileNo : app.cashFileNo) || app.applicationNo;
  const cleanFileNo = fileNoQuery.trim().toLowerCase();

  let instFiles = getInstallmentFiles();
  let cshFiles = getCashFiles();
  let certs = getFileCertificates();

  let resolvedFileId = app.matchedFileId || '';
  let membershipNoForCert = '';
  let createdNewFile = false;

  const transferRecord = buildTransferRecordFromApp(app);
  const newOwner = buildOwnerFromBuyer(app);

  if (isInst) {
    const existingIdx = instFiles.findIndex(
      (f) =>
        (resolvedFileId && f.id === resolvedFileId) ||
        f.fileNo.trim().toLowerCase() === cleanFileNo
    );

    if (existingIdx >= 0) {
      const target = instFiles[existingIdx];
      resolvedFileId = target.id;
      membershipNoForCert = target.membershipNo;

      const alreadyRecorded = (target.transferHistory || []).some(
        (tr) =>
          tr.id === transferRecord.id ||
          tr.remarks?.includes(app.applicationNo) ||
          (app.transferFeeVoucherNo && tr.affidavitNo === app.transferFeeVoucherNo)
      );

      if (!alreadyRecorded) {
        const updated: InstallmentFile = {
          ...target,
          currentOwner: newOwner,
          status: 'Transferred',
          transferHistory: [transferRecord, ...(target.transferHistory || [])],
          updatedAt: now,
        };
        instFiles = instFiles.map((f, i) => (i === existingIdx ? updated : f));
        saveInstallmentFiles(instFiles);
      }
    } else {
      // Newly scheduled file — auto-create InstallmentFile in system with transferHistory
      createdNewFile = true;
      const plotSize = (app.installmentPlotSize || 'A20') as PlotSize;
      const newFileId = `inst-trn-${app.id}`;
      membershipNoForCert = `MS-${fileNoQuery.toUpperCase()}`;
      const newFile: InstallmentFile = {
        id: newFileId,
        fileNo: fileNoQuery,
        membershipNo: membershipNoForCert,
        category: app.installmentCategory || 'Wapda',
        size: plotSize,
        bookingDate: app.applicationDate || now.split('T')[0],
        totalPrice: 0,
        downPayment: 0,
        installmentCount: 0,
        installmentFrequency: 'Quarterly',
        installments: [],
        currentOwner: newOwner,
        transferHistory: [transferRecord],
        status: 'Transferred',
        notes: `Auto-created in system from Transfer Deed ${app.applicationNo} (${app.counterName}).`,
        createdAt: now,
        updatedAt: now,
      };
      instFiles = [newFile, ...instFiles];
      saveInstallmentFiles(instFiles);
      resolvedFileId = newFileId;
    }
  } else {
    const existingIdx = cshFiles.findIndex(
      (f) =>
        (resolvedFileId && f.id === resolvedFileId) ||
        f.fileNo.trim().toLowerCase() === cleanFileNo
    );

    if (existingIdx >= 0) {
      const target = cshFiles[existingIdx];
      resolvedFileId = target.id;
      membershipNoForCert = target.receiptNo;

      const alreadyRecorded = (target.transferHistory || []).some(
        (tr) =>
          tr.id === transferRecord.id ||
          tr.remarks?.includes(app.applicationNo) ||
          (app.transferFeeVoucherNo && tr.affidavitNo === app.transferFeeVoucherNo)
      );

      if (!alreadyRecorded) {
        const updated: CashFile = {
          ...target,
          currentOwner: newOwner,
          status: 'Transferred',
          transferHistory: [transferRecord, ...(target.transferHistory || [])],
          updatedAt: now,
        };
        cshFiles = cshFiles.map((f, i) => (i === existingIdx ? updated : f));
        saveCashFiles(cshFiles);
      }
    } else {
      // Newly scheduled file — auto-create CashFile in system with transferHistory
      createdNewFile = true;
      const newFileId = `cash-trn-${app.id}`;
      membershipNoForCert = app.transferFeeVoucherNo || fileNoQuery.toUpperCase();
      const newFile: CashFile = {
        id: newFileId,
        fileNo: fileNoQuery,
        site: app.cashSite || 'Bosan Road',
        mozajat: app.cashMozajat || 'Mauza Bosan',
        sizeDescription: 'Cash Road File',
        marlas: 10,
        bookingDate: app.applicationDate || now.split('T')[0],
        totalCashPrice: 0,
        tokenOrBayanaPaid: 0,
        remainingCashPayable: 0,
        paymentMethod: 'Bank Pay Order',
        receiptNo: membershipNoForCert,
        currentOwner: newOwner,
        transferHistory: [transferRecord],
        registryIntiqalStatus: 'Registered / Intiqal Complete',
        possessionStatus: 'Open File',
        status: 'Transferred',
        notes: `Auto-created in system from Transfer Deed ${app.applicationNo} (${app.counterName}).`,
        createdAt: now,
        updatedAt: now,
      };
      cshFiles = [newFile, ...cshFiles];
      saveCashFiles(cshFiles);
      resolvedFileId = newFileId;
    }
  }

  // Ensure an automatic File Certificate exists for this completed transfer & file
  let existingCert = certs.find(
    (c) =>
      c.applicationNo === app.applicationNo ||
      (c.fileNo.trim().toLowerCase() === cleanFileNo &&
        c.buyerCnic.trim().toLowerCase() === (app.buyerCnic || '').trim().toLowerCase())
  );

  if (!existingCert) {
    existingCert = createAutoCertificateFromApp(app, membershipNoForCert);
    certs = [existingCert, ...certs];
    saveFileCertificates(certs);
  }

  return {
    installmentFiles: instFiles,
    cashFiles: cshFiles,
    certificates: certs,
    matchedFileId: resolvedFileId,
    certificate: existingCert,
    createdNewFile,
  };
};

const deriveCertDigits = (fileNo: string): string => {
  const digits = fileNo.replace(/[^0-9]/g, '');
  if (digits.length >= 4) return digits.slice(-4);
  let hash = 0;
  for (let i = 0; i < fileNo.length; i++) {
    hash = (hash * 31 + fileNo.charCodeAt(i)) % 9000;
  }
  return String(1000 + hash);
};

export const createAutoCertificateForInstallmentFile = (
  file: InstallmentFile
): FileCertificateRecord => {
  const sizeInfo = PLOT_SIZE_CONFIG[file.size];
  const latestTransfer = file.transferHistory?.[0];
  const issueDate = latestTransfer?.transferDate || file.bookingDate || new Date().toISOString().split('T')[0];

  return {
    id: `cert-file-${file.id}`,
    certificateNo: `WECHS-CERT-${issueDate.slice(0, 4)}-${deriveCertDigits(file.fileNo)}`,
    issueDate,
    applicationNo: latestTransfer?.transferNo || file.membershipNo || file.fileNo,
    fileCategoryType: 'Installment',
    fileNo: file.fileNo,
    membershipNo: file.membershipNo || `MS-${file.fileNo}`,
    quotaOrSite: file.category,
    sizeOrMauza: `${file.size} (${sizeInfo?.title || ''})`,
    dimensionsOrBlock: sizeInfo?.typicalDimensions || 'As per Society Master Plan',
    buyerName: file.currentOwner.fullName,
    buyerFatherOrHusband: file.currentOwner.fatherOrHusbandName || '',
    buyerCnic: file.currentOwner.cnic || '',
    buyerPhone: file.currentOwner.phone || '',
    buyerAddress: file.currentOwner.address || '',
    buyerPhotoUrl: file.currentOwner.photoUrl,
    buyerNomineeName: file.currentOwner.nomineeName || '',
    buyerNomineeRelation: file.currentOwner.nomineeRelation || 'Wife',
    buyerNomineeCnic: file.currentOwner.nomineeCnic,
    sellerName: latestTransfer?.previousOwner?.fullName || 'Original Society Allotment',
    transferDate: issueDate,
    authorizedBy: 'Gen. Secretary, W.E.C.H.S. Multan Phase III',
    remarks: `Certified that ${file.currentOwner.fullName} is the lawful registered allottee of Installment File ${file.fileNo} (${file.category} • ${file.size}) in W.E.C.H.S. Multan Phase III records.`,
    createdAt: file.updatedAt || file.createdAt || new Date().toISOString(),
    createdBy: 'System Auto-Issued',
  };
};

export const createAutoCertificateForCashFile = (
  file: CashFile
): FileCertificateRecord => {
  const latestTransfer = file.transferHistory?.[0];
  const issueDate = latestTransfer?.transferDate || file.bookingDate || new Date().toISOString().split('T')[0];

  return {
    id: `cert-file-${file.id}`,
    certificateNo: `WECHS-CERT-${issueDate.slice(0, 4)}-${deriveCertDigits(file.fileNo)}`,
    issueDate,
    applicationNo: latestTransfer?.transferNo || file.receiptNo || file.fileNo,
    fileCategoryType: 'Cash',
    fileNo: file.fileNo,
    membershipNo: file.receiptNo || file.fileNo,
    quotaOrSite: file.site,
    sizeOrMauza: `${file.sizeDescription}${file.mozajat ? ` • ${file.mozajat}` : ''}`,
    dimensionsOrBlock: file.khasraNo ? `Khasra ${file.khasraNo}` : file.dimensions || 'As per Site Plan',
    buyerName: file.currentOwner.fullName,
    buyerFatherOrHusband: file.currentOwner.fatherOrHusbandName || '',
    buyerCnic: file.currentOwner.cnic || '',
    buyerPhone: file.currentOwner.phone || '',
    buyerAddress: file.currentOwner.address || '',
    buyerPhotoUrl: file.currentOwner.photoUrl,
    buyerNomineeName: file.currentOwner.nomineeName || '',
    buyerNomineeRelation: file.currentOwner.nomineeRelation || 'Wife',
    buyerNomineeCnic: file.currentOwner.nomineeCnic,
    sellerName: latestTransfer?.previousOwner?.fullName || 'Original Society Allotment',
    transferDate: issueDate,
    authorizedBy: 'Gen. Secretary, W.E.C.H.S. Multan Phase III',
    remarks: `Certified that ${file.currentOwner.fullName} is the lawful registered allottee of Cash File ${file.fileNo} (${file.site} • ${file.mozajat}) in W.E.C.H.S. Multan Phase III records.`,
    createdAt: file.updatedAt || file.createdAt || new Date().toISOString(),
    createdBy: 'System Auto-Issued',
  };
};

export const ensureCertificateForFile = (
  fileNo: string
): { certificate: FileCertificateRecord | null; certificates: FileCertificateRecord[] } => {
  const clean = fileNo.trim().toLowerCase();
  let certs = getFileCertificates();
  const existing = certs.find((c) => c.fileNo.trim().toLowerCase() === clean);
  if (existing) {
    return { certificate: existing, certificates: certs };
  }

  const instMatch = getInstallmentFiles().find((f) => f.fileNo.trim().toLowerCase() === clean);
  if (instMatch) {
    const created = createAutoCertificateForInstallmentFile(instMatch);
    certs = [created, ...certs];
    saveFileCertificates(certs);
    return { certificate: created, certificates: certs };
  }

  const cashMatch = getCashFiles().find((f) => f.fileNo.trim().toLowerCase() === clean);
  if (cashMatch) {
    const created = createAutoCertificateForCashFile(cashMatch);
    certs = [created, ...certs];
    saveFileCertificates(certs);
    return { certificate: created, certificates: certs };
  }

  return { certificate: null, certificates: certs };
};

export const syncAllCompletedTransfers = (): {
  installmentFiles: InstallmentFile[];
  cashFiles: CashFile[];
  transferApplications: TransferApplication[];
  certificates: FileCertificateRecord[];
} => {
  const apps = getTransferApplications();
  let changedApps = false;

  const updatedApps = apps.map((app) => {
    if (app.status !== 'Completed') return app;
    const res = syncCompletedTransferRecord(app);
    if (res.matchedFileId && app.matchedFileId !== res.matchedFileId) {
      changedApps = true;
      return { ...app, matchedFileId: res.matchedFileId };
    }
    return app;
  });

  if (changedApps) {
    saveTransferApplications(updatedApps);
  }

  const instFiles = getInstallmentFiles();
  const cshFiles = getCashFiles();
  let certs = getFileCertificates();
  let certsChanged = false;

  instFiles.forEach((file) => {
    const exists = certs.some(
      (c) => c.fileNo.trim().toLowerCase() === file.fileNo.trim().toLowerCase()
    );
    if (!exists) {
      certs = [...certs, createAutoCertificateForInstallmentFile(file)];
      certsChanged = true;
    }
  });

  cshFiles.forEach((file) => {
    const exists = certs.some(
      (c) => c.fileNo.trim().toLowerCase() === file.fileNo.trim().toLowerCase()
    );
    if (!exists) {
      certs = [...certs, createAutoCertificateForCashFile(file)];
      certsChanged = true;
    }
  });

  if (certsChanged) {
    saveFileCertificates(certs);
  }

  return {
    installmentFiles: instFiles,
    cashFiles: cshFiles,
    transferApplications: updatedApps,
    certificates: certs,
  };
};

export interface WechsDatabaseBackup {
  app: 'WECHS_MULTAN_PHASE_III';
  version: 1;
  exportedAt: string;
  sourceOrigin?: string;
  data: {
    installmentFiles: InstallmentFile[];
    cashFiles: CashFile[];
    appointments: TransferSlotAppointment[];
    transferApplications: TransferApplication[];
    fileCertificates: FileCertificateRecord[];
    smsLogs: SMSLog[];
    smsConfig?: SMSGatewayConfig;
    auditLogs: AuditLog[];
    systemUsers?: SystemUser[];
  };
}

export const createDatabaseBackup = (): WechsDatabaseBackup => {
  return {
    app: 'WECHS_MULTAN_PHASE_III',
    version: 1,
    exportedAt: new Date().toISOString(),
    sourceOrigin: typeof window !== 'undefined' ? window.location.origin : undefined,
    data: {
      installmentFiles: getInstallmentFiles(),
      cashFiles: getCashFiles(),
      appointments: getAppointments(),
      transferApplications: getTransferApplications(),
      fileCertificates: getFileCertificates(),
      smsLogs: getSMSLogs(),
      smsConfig: getSMSConfig(),
      auditLogs: getAuditLogs(),
      systemUsers: getSystemUsers(),
    },
  };
};

export const countScannedDocumentsInBackup = (
  instFiles: InstallmentFile[],
  cshFiles: CashFile[],
  apps: TransferApplication[]
): number => {
  const fromInst = instFiles.reduce((sum, f) => sum + (f.scannedDocuments?.length || 0), 0);
  const fromCash = cshFiles.reduce((sum, f) => sum + (f.scannedDocuments?.length || 0), 0);
  const fromApps = apps.reduce((sum, a) => sum + (a.scannedDocuments?.length || 0), 0);
  return fromInst + fromCash + fromApps;
};

export interface ParsedBackupSummary {
  valid: boolean;
  error?: string;
  exportedAt?: string;
  sourceOrigin?: string;
  counts?: {
    installmentFiles: number;
    cashFiles: number;
    appointments: number;
    transferApplications: number;
    fileCertificates: number;
    scannedDocuments: number;
    smsLogs: number;
    auditLogs: number;
    systemUsers: number;
  };
  normalized?: WechsDatabaseBackup['data'];
}

export const validateBackupPayload = (rawInput: unknown): ParsedBackupSummary => {
  if (!rawInput || typeof rawInput !== 'object') {
    return { valid: false, error: 'Invalid backup file: expected a JSON object.' };
  }

  const record = rawInput as Record<string, any>;
  const payload =
    record.data && typeof record.data === 'object' ? (record.data as Record<string, any>) : record;

  const hasCoreArrays =
    Array.isArray(payload.installmentFiles) ||
    Array.isArray(payload.cashFiles) ||
    Array.isArray(payload.appointments) ||
    Array.isArray(payload.transferApplications);

  if (!hasCoreArrays) {
    return {
      valid: false,
      error:
        'Unrecognized JSON format. Please select a backup file exported from WECHS Multan Phase III Settings.',
    };
  }

  const installmentFiles: InstallmentFile[] = Array.isArray(payload.installmentFiles)
    ? payload.installmentFiles
    : [];
  const cashFiles: CashFile[] = Array.isArray(payload.cashFiles) ? payload.cashFiles : [];
  const appointments: TransferSlotAppointment[] = Array.isArray(payload.appointments)
    ? payload.appointments
    : [];
  const transferApplications: TransferApplication[] = Array.isArray(payload.transferApplications)
    ? payload.transferApplications
    : [];
  const fileCertificates: FileCertificateRecord[] = Array.isArray(payload.fileCertificates)
    ? payload.fileCertificates
    : [];
  const smsLogs: SMSLog[] = Array.isArray(payload.smsLogs) ? payload.smsLogs : [];
  const auditLogs: AuditLog[] = Array.isArray(payload.auditLogs) ? payload.auditLogs : [];
  const systemUsers: SystemUser[] = Array.isArray(payload.systemUsers) ? payload.systemUsers : [];

  return {
    valid: true,
    exportedAt: typeof record.exportedAt === 'string' ? record.exportedAt : undefined,
    sourceOrigin: typeof record.sourceOrigin === 'string' ? record.sourceOrigin : undefined,
    counts: {
      installmentFiles: installmentFiles.length,
      cashFiles: cashFiles.length,
      appointments: appointments.length,
      transferApplications: transferApplications.length,
      fileCertificates: fileCertificates.length,
      scannedDocuments: countScannedDocumentsInBackup(
        installmentFiles,
        cashFiles,
        transferApplications
      ),
      smsLogs: smsLogs.length,
      auditLogs: auditLogs.length,
      systemUsers: systemUsers.length,
    },
    normalized: {
      installmentFiles,
      cashFiles,
      appointments,
      transferApplications,
      fileCertificates,
      smsConfig:
        payload.smsConfig && typeof payload.smsConfig === 'object'
          ? (payload.smsConfig as SMSGatewayConfig)
          : undefined,
      smsLogs,
      auditLogs,
      systemUsers: systemUsers.length > 0 ? systemUsers : undefined,
    },
  };
};

export const importDatabaseBackup = (
  rawInput: unknown,
  options?: { includeUsers?: boolean }
): {
  installmentFiles: InstallmentFile[];
  cashFiles: CashFile[];
  appointments: TransferSlotAppointment[];
  transferApplications: TransferApplication[];
  certificates: FileCertificateRecord[];
  smsLogs: SMSLog[];
  scannedDocumentsCount: number;
} => {
  const parsed = validateBackupPayload(rawInput);
  if (!parsed.valid || !parsed.normalized) {
    throw new Error(parsed.error || 'Invalid backup file.');
  }

  const data = parsed.normalized;
  saveInstallmentFiles(data.installmentFiles);
  saveCashFiles(data.cashFiles);
  saveAppointments(data.appointments);
  saveTransferApplications(data.transferApplications);

  if (data.fileCertificates.length > 0) {
    saveFileCertificates(data.fileCertificates);
  } else {
    try {
      localStorage.removeItem(WECHS_KEYS.FILE_CERTIFICATES);
    } catch {
      // ignore storage errors
    }
  }

  saveSMSLogs(data.smsLogs);
  if (data.smsConfig) {
    saveSMSConfig(data.smsConfig);
  }
  if (data.auditLogs.length > 0) {
    saveAuditLogs(data.auditLogs);
  }
  if (options?.includeUsers !== false && data.systemUsers && data.systemUsers.length > 0) {
    saveSystemUsers(data.systemUsers);
  }

  const synced = syncAllCompletedTransfers();
  const appointments = getAppointments();
  const smsLogs = getSMSLogs();

  return {
    installmentFiles: synced.installmentFiles,
    cashFiles: synced.cashFiles,
    appointments,
    transferApplications: synced.transferApplications,
    certificates: synced.certificates,
    smsLogs,
    scannedDocumentsCount: countScannedDocumentsInBackup(
      synced.installmentFiles,
      synced.cashFiles,
      synced.transferApplications
    ),
  };
};


