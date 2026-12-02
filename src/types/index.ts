export type InstallmentCategory = 'Wapda' | 'Mapco' | 'Govt' | 'General Public';

export type PlotSize = 'A20' | 'B10' | 'C7' | 'D5';

export interface PlotSizeInfo {
  code: PlotSize;
  title: string;
  marlas: number;
  squareYards: number;
  squareFeet: number;
  typicalDimensions: string;
}

export const PLOT_SIZE_CONFIG: Record<PlotSize, PlotSizeInfo> = {
  A20: {
    code: 'A20',
    title: '1 Kanal (20 Marla)',
    marlas: 20,
    squareYards: 500,
    squareFeet: 4500,
    typicalDimensions: '50 x 90 ft',
  },
  B10: {
    code: 'B10',
    title: '10 Marla',
    marlas: 10,
    squareYards: 250,
    squareFeet: 2250,
    typicalDimensions: '35 x 65 ft',
  },
  C7: {
    code: 'C7',
    title: '7 Marla',
    marlas: 7,
    squareYards: 175,
    squareFeet: 1575,
    typicalDimensions: '30 x 52.5 ft',
  },
  D5: {
    code: 'D5',
    title: '5 Marla',
    marlas: 5,
    squareYards: 125,
    squareFeet: 1125,
    typicalDimensions: '25 x 45 ft',
  },
};

export type CashFileSite = 'Khanewal Road' | 'Mattital Road' | 'Bosan Road' | string;

export interface Installment {
  id: string;
  installmentNo: number;
  title: string; // e.g. "Down Payment", "1st Installment", "Balloting Due"
  dueDate: string;
  amountDue: number;
  amountPaid: number;
  paidDate?: string;
  paymentMethod?: 'Cash' | 'Bank Pay Order' | 'Online Transfer' | 'Cheque';
  bankName?: string;
  receiptNo?: string;
  transactionRef?: string;
  status: 'Pending' | 'Paid' | 'Partial' | 'Overdue';
  surcharge?: number;
  remarks?: string;
}

export interface OwnerDetails {
  fullName: string;
  fatherOrHusbandName: string;
  cnic: string; // Pakistan CNIC format: 36302-1234567-1
  phone: string;
  altPhone?: string;
  email?: string;
  address: string;
  city: string;
  nomineeName: string;
  nomineeRelation: string;
  nomineeCnic?: string;
  photoUrl?: string;
  idCardDocUrl?: string;
}

export interface FileTransferRecord {
  id: string;
  transferDate: string;
  transferNo: string;
  previousOwner: OwnerDetails;
  newOwner: OwnerDetails;
  transferFee: number;
  affidavitNo: string;
  status: 'Completed' | 'Pending Verification';
  transferOfficer: string;
  remarks?: string;
}

export type FileStatus = 'Active' | 'Complete' | 'Transferred' | 'Cancelled' | 'Blocked';

export interface InstallmentFile {
  id: string;
  fileNo: string; // e.g., "WPD-A20-0104", "MPC-B10-0220"
  membershipNo: string;
  category: InstallmentCategory;
  size: PlotSize;
  bookingDate: string;
  totalPrice: number;
  downPayment: number;
  installmentCount: number;
  installmentFrequency: 'Monthly' | 'Quarterly' | 'Bi-Annual';
  installments: Installment[];
  currentOwner: OwnerDetails;
  transferHistory: FileTransferRecord[];
  status: FileStatus;
  scannedDocuments?: ScannedDocument[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CashFile {
  id: string;
  fileNo: string; // e.g., "CF-BOS-0081"
  site: CashFileSite;
  mozajat: string; // Mauza (e.g., Mauza Bosan, Mauza Durana Langana, Mauza Mattital)
  khasraNo?: string;
  khatoniNo?: string;
  khewatNo?: string;
  sizeDescription: string; // e.g., "10 Marla", "1 Kanal (20 Marla)", "5 Marla"
  marlas: number;
  dimensions?: string;
  bookingDate: string;
  totalCashPrice: number;
  tokenOrBayanaPaid: number;
  remainingCashPayable: number;
  paymentClearanceDate?: string;
  paymentMethod: 'Cash' | 'Bank Pay Order' | 'Cross Cheque' | 'Wire Transfer';
  bankReference?: string;
  receiptNo: string;
  currentOwner: OwnerDetails;
  transferHistory: FileTransferRecord[];
  registryIntiqalStatus: 'Pending' | 'In Process' | 'Registered / Intiqal Complete' | 'Fard Issued';
  possessionStatus: 'Open File' | 'Demarcated' | 'Possession Handed Over';
  status: FileStatus;
  scannedDocuments?: ScannedDocument[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// WECHS MULTAN PHASE III TRANSFER MODULE TYPES
// ==========================================

export type UserRole = 'super_admin' | 'admin' | 'transfer_officer' | 'transfer_manager';

export interface SystemUser {
  id: string;
  username: string;
  email: string;
  name: string;
  role: UserRole;
  accountId?: string; // Assigned if transfer_officer (e.g. 'account1')
  accountLabel?: string;
  phone: string;
  roomNo?: string;
  designation: string;
  passwordHash: string; // Plain/hash for auth check
  allowedIps?: string[]; // Authorized IP addresses (IPv4, IPv6, CIDR, or wildcard)
  ipRestrictionEnabled?: boolean; // Mandatory for admin & transfer_officer; optional for super_admin
  status: 'active' | 'inactive';
  createdAt: string;
  lastLoginAt?: string;
}

export interface TransferOfficerAccount {
  id: string; // 'account1', 'account2', ..., 'account6'
  accountKey: string; // 'account1'
  accountNumber: string; // 'Account 1'
  counterName: string; // 'Counter A'
  officerName: string;
  officerDesignation: string;
  phone: string;
  email: string;
  roomNo: string;
  status: 'Active' | 'On Leave' | 'Busy';
}

export interface UserSession {
  id: string;
  username: string;
  email: string;
  name: string;
  role: UserRole;
  accountId?: string; // Assigned if transfer_officer
  accountLabel?: string;
  loginIp?: string; // Detected IP address used at authentication
  token?: string;
  loginTime?: string;
}

export type AuditActionType =
  | 'LOGIN'
  | 'LOGOUT'
  | 'FAILED_LOGIN'
  | 'CREATE_FILE'
  | 'UPDATE_FILE'
  | 'DELETE_FILE'
  | 'SCHEDULE_SLOT'
  | 'CANCEL_SLOT'
  | 'EXECUTE_TRANSFER'
  | 'UPLOAD_PHOTOGRAPH'
  | 'CREATE_USER'
  | 'UPDATE_USER'
  | 'TOGGLE_USER_STATUS'
  | 'DELETE_USER'
  | 'UPDATE_SETTINGS'
  | 'DISPATCH_SMS';

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: AuditActionType;
  targetType: 'file' | 'appointment' | 'application' | 'user' | 'setting' | 'auth' | 'sms';
  targetId?: string;
  details: string;
  ipAddress?: string;
  timestamp: string;
}

export interface TransferSlotAppointment {
  id: string;
  tokenNumber: string; // e.g. "WECHS-TKN-0041"
  slotDate: string; // YYYY-MM-DD
  slotTime: string; // e.g. "10:30 AM"
  accountId: string; // 'account1' to 'account6'
  accountName: string; // 'Account 1 (Counter A)'
  officerName: string;

  // Essential required fields at time of booking:
  buyerName: string;
  buyerFatherOrHusband?: string;
  buyerCnic?: string;
  buyerPhone: string;
  buyerAddress?: string;
  sellerName: string;
  sellerFatherOrHusband?: string;
  sellerCnic?: string;
  sellerPhone: string;
  sellerAddress?: string;

  // File particulars selected at scheduling (editable by officer at transfer start):
  fileCategoryHint?: 'Installment' | 'Cash';
  installmentCategoryHint?: InstallmentCategory;
  installmentPlotSizeHint?: PlotSize;
  cashSiteHint?: CashFileSite;
  cashMozajatHint?: string;
  fileNoHint?: string;

  status: 'Scheduled' | 'Arrived / In Counter' | 'Pending Manager' | 'Completed' | 'Cancelled';
  smsNotificationSent: boolean;
  smsSentAt?: string;
  smsBuyerMessage?: string;
  smsSellerMessage?: string;

  // If application started:
  transferApplicationId?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type AppointmentPriority = 'Standard' | 'Normal' | 'VIP' | 'Urgent';

export interface TransferAppointment extends Partial<TransferSlotAppointment> {
  id: string;
  appointmentNo: string;
  fileId?: string;
  fileNo?: string;
  fileCategory?: string;
  fileCategoryOrSite?: string;
  fileType?: string;
  hearingDate?: string;
  hearingTime?: string;
  scheduledDate?: string;
  timeSlot?: string;
  counterOrBranch?: string;
  hearingOfficer?: string;
  priority?: AppointmentPriority;
  transferType?: string;
  statusNotes?: string;
  applicantPhone?: string;
  sellerOwner: OwnerDetails;
  buyerOwner: OwnerDetails;
  transferFee: number;
  affidavitNo?: string;
  ndcStatus?: string;
  status?: any;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
}

export interface SMSLog {
  id: string;
  appointmentId?: string;
  recipientType: 'Buyer' | 'Seller';
  recipientName: string;
  recipientPhone: string;
  message: string;
  status: 'Delivered' | 'Pending' | 'Failed';
  gateway: string;
  sentAt: string;
  deliveryResponseCode?: string;
}

export interface ScannedDocument {
  id: string;
  name: string;
  label: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  uploadedAt: string;
  uploadedBy?: string;
}

export interface TransferApplication {
  id: string;
  applicationNo: string; // e.g. "WECHS-PH3-APP-2026-0089"
  appointmentId?: string;
  tokenNumber?: string;
  accountId: string;
  counterName: string;
  transferOfficerName: string;
  applicationDate: string;

  // File Classification
  fileCategoryType: 'Installment' | 'Cash';

  // Installment File particulars (if chosen)
  installmentCategory?: InstallmentCategory; // Wapda, Mapco, Govt, General Public
  installmentPlotSize?: PlotSize; // A20, B10, C7, D5
  installmentFileNo?: string;

  // Cash File particulars (if chosen)
  cashSite?: CashFileSite; // Khanewal Road, Mattital Road, Bosan Road
  cashMozajat?: string;
  cashFileNo?: string;

  // Matched file ID in system (for auto-fill and auto-mutation)
  matchedFileId?: string;

  // Seller Details
  sellerName: string;
  sellerFatherOrHusband: string;
  sellerCnic: string;
  sellerAddress: string;
  sellerPhone: string;
  sellerPhotoUrl?: string;
  sellerIdCardUrl?: string;
  sellerTransferFeeVoucherUrl?: string;
  transferFeeAmount: number;
  transferFeeVoucherNo: string;
  transferFeeChallanUrl?: string;
  transferFeeChallanName?: string;

  // Buyer Details
  buyerName: string;
  buyerFatherOrHusband: string;
  buyerCnic: string;
  buyerAddress: string;
  buyerPhone: string;
  buyerPhotoUrl?: string;
  buyerIdCardUrl?: string;
  buyerNomineeName: string;
  buyerNomineeRelation: string;
  buyerNomineeCnic?: string;

  // Physical verification & sign checklist
  biometricThumbSellerCompleted: boolean;
  signatureSellerCompleted: boolean;
  biometricThumbBuyerCompleted: boolean;
  signatureBuyerCompleted: boolean;
  officerAttestationCompleted: boolean;

  // Officer lock & Transfer Manager finalization
  lockedByOfficer?: boolean;
  officerSavedAt?: string;
  scannedDocuments?: ScannedDocument[];
  managerFinalizedAt?: string;
  managerFinalizedBy?: string;

  status: 'In Progress' | 'Completed' | 'Pending Verification';
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FileCertificateRecord {
  id: string;
  certificateNo: string;
  issueDate: string;
  applicationNo?: string;
  fileCategoryType: 'Installment' | 'Cash';
  fileNo: string;
  membershipNo?: string;
  quotaOrSite: string;
  sizeOrMauza: string;
  dimensionsOrBlock?: string;
  buyerName: string;
  buyerFatherOrHusband: string;
  buyerCnic: string;
  buyerPhone: string;
  buyerAddress: string;
  buyerPhotoUrl?: string;
  buyerNomineeName: string;
  buyerNomineeRelation: string;
  buyerNomineeCnic?: string;
  sellerName?: string;
  transferDate?: string;
  authorizedBy?: string;
  remarks?: string;
  createdAt: string;
  createdBy: string;
}

export type ActiveTab = 
  | 'dashboard' 
  | 'transfer-schedule' 
  | 'files-list' 
  | 'quick-verify' 
  | 'sms-logs'
  | 'audit-logs'
  | 'user-management' 
  | 'settings'
  | 'add-file'
  | 'transfer-application'
  | 'transfer-manager'
  | 'file-certificate';
