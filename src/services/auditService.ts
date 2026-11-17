import { AuditLog, AuditActionType, UserRole } from '../types';
import { getCachedClientIp } from './ipService';

const AUDIT_STORAGE_KEY = 'wechs_audit_logs_v1';

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'aud-001',
    userId: 'usr-super-admin',
    userName: 'Chaudhary Umair (DG)',
    userRole: 'super_admin',
    action: 'LOGIN',
    targetType: 'auth',
    details: 'Super Admin logged in from Executive Terminal.',
    ipAddress: '192.168.10.5 (DG Office)',
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 'aud-002',
    userId: 'usr-admin',
    userName: 'Rana Tariq (Registrar)',
    userRole: 'admin',
    action: 'LOGIN',
    targetType: 'auth',
    details: 'Admin operational login to scheduling portal.',
    ipAddress: '192.168.10.12 (Admin Branch)',
    timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
  },
  {
    id: 'aud-003',
    userId: 'usr-admin',
    userName: 'Rana Tariq (Registrar)',
    userRole: 'admin',
    action: 'SCHEDULE_SLOT',
    targetType: 'appointment',
    targetId: 'apt-001',
    details: 'Booked Transfer Slot WECHS-TKN-0012 for Account 1 (Counter A). Auto-SMS dispatched.',
    ipAddress: '192.168.10.12 (Admin Branch)',
    timestamp: new Date(Date.now() - 3600000 * 2.5).toISOString(),
  },
  {
    id: 'aud-004',
    userId: 'usr-officer-1',
    userName: 'Engr. Tariq Mehmood',
    userRole: 'transfer_officer',
    action: 'LOGIN',
    targetType: 'auth',
    details: 'Transfer Officer logged in to Counter A - Desk 1 terminal.',
    ipAddress: '192.168.10.21 (Counter A)',
    timestamp: new Date(Date.now() - 3600000 * 1.5).toISOString(),
  },
  {
    id: 'aud-005',
    userId: 'usr-officer-1',
    userName: 'Engr. Tariq Mehmood',
    userRole: 'transfer_officer',
    action: 'EXECUTE_TRANSFER',
    targetType: 'application',
    targetId: 'app-001',
    details: 'In-person verification of Seller & Buyer, biometric thumb capture, and Rs. 10,000 fee voucher logged.',
    ipAddress: '192.168.10.21 (Counter A)',
    timestamp: new Date(Date.now() - 3600000 * 0.8).toISOString(),
  },
];

export const getAuditLogs = (): AuditLog[] => {
  try {
    const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
    if (!raw) {
      saveAuditLogs(INITIAL_AUDIT_LOGS);
      return INITIAL_AUDIT_LOGS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading audit logs:', err);
    return INITIAL_AUDIT_LOGS;
  }
};

export const saveAuditLogs = (logs: AuditLog[]): void => {
  try {
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(logs));
  } catch (err) {
    console.error('Error saving audit logs:', err);
  }
};

export const logAuditEvent = (params: {
  userId: string;
  userName: string;
  userRole: UserRole;
  action: AuditActionType;
  targetType: 'file' | 'appointment' | 'application' | 'user' | 'setting' | 'auth' | 'sms';
  targetId?: string;
  details: string;
  ipAddress?: string;
}): AuditLog => {
  const currentLogs = getAuditLogs();
  const newLog: AuditLog = {
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId: params.userId,
    userName: params.userName,
    userRole: params.userRole,
    action: params.action,
    targetType: params.targetType,
    targetId: params.targetId,
    details: params.details,
    ipAddress: params.ipAddress || getCachedClientIp() || 'Unverified Terminal',
    timestamp: new Date().toISOString(),
  };

  const updated = [newLog, ...currentLogs].slice(0, 500); // Keep last 500 records
  saveAuditLogs(updated);
  return newLog;
};

export const clearAuditLogs = (actorRole: UserRole): boolean => {
  if (actorRole !== 'super_admin') {
    console.warn('Unauthorized attempt to clear audit logs.');
    return false;
  }
  saveAuditLogs([]);
  return true;
};
