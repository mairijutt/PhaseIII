import { InstallmentFile, CashFile, Installment, FileTransferRecord, OwnerDetails } from '../types';
import { INITIAL_INSTALLMENT_FILES, INITIAL_CASH_FILES } from '../data/initialData';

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
    transferHistory: [transferRecord, ...(target.transferHistory || [])],
    updatedAt: new Date().toISOString(),
  };

  files[fileIndex] = updatedFile;
  saveInstallmentFiles(files);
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
    transferHistory: [transferRecord, ...(target.transferHistory || [])],
    updatedAt: new Date().toISOString(),
  };

  files[fileIndex] = updatedFile;
  saveCashFiles(files);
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
};

import { TransferSlotAppointment, TransferApplication, UserSession, UserRole } from '../types';
import { INITIAL_APPOINTMENTS, INITIAL_TRANSFER_APPLICATIONS, OFFICER_ACCOUNTS } from '../data/initialData';

export const getAppointments = (): TransferSlotAppointment[] => {
  try {
    const raw = localStorage.getItem(WECHS_KEYS.APPOINTMENTS);
    if (!raw) {
      saveAppointments(INITIAL_APPOINTMENTS);
      return INITIAL_APPOINTMENTS;
    }
    return JSON.parse(raw);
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
    return JSON.parse(raw);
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

// User Session Switcher (Super Admin, Admin, Transfer Officer Account 1..6)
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

