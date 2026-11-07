import { SystemUser, UserSession, UserRole } from '../types';
import { logAuditEvent } from './auditService';
import { OFFICER_ACCOUNTS } from '../data/initialData';

const USERS_STORAGE_KEY = 'wechs_system_users_v2';
const SESSION_STORAGE_KEY = 'wechs_auth_session_v2';

// Initial pre-configured accounts with secure default credentials
export const DEFAULT_SYSTEM_USERS: SystemUser[] = [
  {
    id: 'usr-super-admin',
    username: 'superadmin',
    email: 'admin@wechs.multan.pk',
    name: 'Chaudhary Umair (Director General)',
    role: 'super_admin',
    phone: '0300-6300001',
    roomNo: 'Executive Chamber 101',
    designation: 'Director General WECHS Multan',
    passwordHash: 'Admin@123',
    status: 'active',
    createdAt: '2025-01-01T00:00:00Z',
    lastLoginAt: '2026-11-06T08:00:00Z',
  },
  {
    id: 'usr-admin',
    username: 'admin',
    email: 'operations@wechs.multan.pk',
    name: 'Rana Tariq Assistant Registrar',
    role: 'admin',
    phone: '0301-7200002',
    roomNo: 'Admin Wing Room 204',
    designation: 'Assistant Registrar Operations',
    passwordHash: 'Admin@123',
    status: 'active',
    createdAt: '2025-01-05T00:00:00Z',
    lastLoginAt: '2026-11-06T08:30:00Z',
  },
  ...OFFICER_ACCOUNTS.map((acc, index) => ({
    id: `usr-officer-${index + 1}`,
    username: `officer${index + 1}`,
    email: acc.email || `officer${index + 1}@wechs.multan.pk`,
    name: acc.officerName,
    role: 'transfer_officer' as UserRole,
    accountId: acc.id,
    accountLabel: `${acc.accountNumber} (${acc.counterName})`,
    phone: acc.phone,
    roomNo: acc.roomNo,
    designation: acc.officerDesignation,
    passwordHash: 'Officer@123',
    status: 'active' as const,
    createdAt: '2025-01-10T00:00:00Z',
    lastLoginAt: '2026-11-06T09:00:00Z',
  })),
];

export const getSystemUsers = (): SystemUser[] => {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      saveSystemUsers(DEFAULT_SYSTEM_USERS);
      return DEFAULT_SYSTEM_USERS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading system users:', err);
    return DEFAULT_SYSTEM_USERS;
  }
};

export const saveSystemUsers = (users: SystemUser[]): void => {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (err) {
    console.error('Error saving system users:', err);
  }
};

export const getStoredSession = (): UserSession | null => {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Error reading stored session:', err);
  }
  return null;
};

export const saveSession = (session: UserSession): void => {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch (err) {
    console.error('Error saving session:', err);
  }
};

export const clearSession = (): void => {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch (err) {
    console.error('Error clearing session:', err);
  }
};

// Authenticate user credentials securely
export const login = (
  usernameOrEmail: string,
  passwordPlain: string
): { success: boolean; session?: UserSession; error?: string } => {
  const cleanInput = usernameOrEmail.trim().toLowerCase();
  const cleanPass = passwordPlain.trim();

  if (!cleanInput || !cleanPass) {
    return { success: false, error: 'Please enter both username/email and password.' };
  }

  const users = getSystemUsers();
  const user = users.find(
    (u) =>
      u.username.toLowerCase() === cleanInput ||
      u.email.toLowerCase() === cleanInput
  );

  if (!user) {
    logAuditEvent({
      userId: 'unknown',
      userName: cleanInput,
      userRole: 'transfer_officer',
      action: 'FAILED_LOGIN',
      targetType: 'auth',
      details: `Failed login attempt for nonexistent user "${cleanInput}".`,
    });
    return { success: false, error: 'Invalid username or password. Please verify your credentials.' };
  }

  if (user.status !== 'active') {
    logAuditEvent({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'FAILED_LOGIN',
      targetType: 'auth',
      details: `Login blocked for deactivated account "${user.username}".`,
    });
    return {
      success: false,
      error: 'This account has been deactivated by Super Admin. Contact society management.',
    };
  }

  // Password matching
  if (user.passwordHash !== cleanPass) {
    logAuditEvent({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'FAILED_LOGIN',
      targetType: 'auth',
      details: `Incorrect password attempt for user "${user.username}".`,
    });
    return { success: false, error: 'Invalid password. Please check your password and try again.' };
  }

  // Update last login
  const now = new Date().toISOString();
  const updatedUsers = users.map((u) => (u.id === user.id ? { ...u, lastLoginAt: now } : u));
  saveSystemUsers(updatedUsers);

  // Create session object
  const session: UserSession = {
    id: user.id,
    username: user.username,
    email: user.email,
    name: user.name,
    role: user.role,
    accountId: user.accountId,
    accountLabel: user.accountLabel,
    token: `WECHS-AUTH-${Math.random().toString(36).substring(2)}-${Date.now()}`,
    loginTime: now,
  };

  saveSession(session);

  logAuditEvent({
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: 'LOGIN',
    targetType: 'auth',
    details: `Successful login as ${user.role} (${user.name}). Session token issued.`,
  });

  return { success: true, session };
};

// Logout
export const logout = (currentSession?: UserSession | null): void => {
  if (currentSession) {
    logAuditEvent({
      userId: currentSession.id,
      userName: currentSession.name,
      userRole: currentSession.role,
      action: 'LOGOUT',
      targetType: 'auth',
      details: `User logged out of terminal.`,
    });
  }
  clearSession();
};

// RBAC: Check page/tab authorization
export const canAccessTab = (role: UserRole, tab: string): boolean => {
  switch (tab) {
    case 'dashboard':
    case 'transfer-schedule':
    case 'quick-verify':
    case 'sms-logs':
      return true; // All authenticated roles can access their contextual schedule & dashboard

    case 'files-list':
    case 'add-file':
      return role === 'super_admin' || role === 'admin';

    case 'transfer-application':
      return true; // All roles can execute transfers (Transfer Officers only for their counter)

    case 'user-management':
    case 'audit-logs':
    case 'settings':
      return role === 'super_admin'; // STRICT: Only Super Admin

    default:
      return true;
  }
};

// CRUD for User Accounts (Super Admin only)
export const createSystemUser = (
  actorRole: UserRole,
  newUser: Omit<SystemUser, 'id' | 'createdAt'>
): { success: boolean; user?: SystemUser; error?: string } => {
  if (actorRole !== 'super_admin') {
    return { success: false, error: 'Permission Denied: Only Super Admin can create user accounts.' };
  }

  const users = getSystemUsers();
  if (users.some((u) => u.username.toLowerCase() === newUser.username.toLowerCase())) {
    return { success: false, error: 'Username already in use. Please select a unique username.' };
  }
  if (users.some((u) => u.email.toLowerCase() === newUser.email.toLowerCase())) {
    return { success: false, error: 'Email already registered with another user.' };
  }

  const created: SystemUser = {
    ...newUser,
    id: `usr-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };

  saveSystemUsers([...users, created]);

  logAuditEvent({
    userId: 'usr-super-admin',
    userName: 'Super Admin',
    userRole: 'super_admin',
    action: 'CREATE_USER',
    targetType: 'user',
    targetId: created.id,
    details: `Created new user account "${created.username}" with role ${created.role}.`,
  });

  return { success: true, user: created };
};

export const updateSystemUser = (
  actorRole: UserRole,
  userId: string,
  updates: Partial<SystemUser>
): { success: boolean; error?: string } => {
  if (actorRole !== 'super_admin') {
    return { success: false, error: 'Permission Denied: Only Super Admin can modify system accounts.' };
  }

  const users = getSystemUsers();
  const index = users.findIndex((u) => u.id === userId);
  if (index === -1) {
    return { success: false, error: 'User account not found.' };
  }

  // Prevent modifying core Super Admin to lower role
  if (users[index].id === 'usr-super-admin' && updates.role && updates.role !== 'super_admin') {
    return { success: false, error: 'Cannot downgrade Primary Super Admin role.' };
  }

  users[index] = { ...users[index], ...updates };
  saveSystemUsers(users);

  logAuditEvent({
    userId: 'usr-super-admin',
    userName: 'Super Admin',
    userRole: 'super_admin',
    action: 'UPDATE_USER',
    targetType: 'user',
    targetId: userId,
    details: `Updated details for user "${users[index].username}".`,
  });

  return { success: true };
};

export const toggleSystemUserStatus = (
  actorRole: UserRole,
  userId: string
): { success: boolean; newStatus?: 'active' | 'inactive'; error?: string } => {
  if (actorRole !== 'super_admin') {
    return { success: false, error: 'Permission Denied: Only Super Admin can activate/deactivate accounts.' };
  }

  if (userId === 'usr-super-admin') {
    return { success: false, error: 'Primary Super Admin account cannot be deactivated.' };
  }

  const users = getSystemUsers();
  const target = users.find((u) => u.id === userId);
  if (!target) return { success: false, error: 'User not found.' };

  const newStatus = target.status === 'active' ? 'inactive' : 'active';
  target.status = newStatus;
  saveSystemUsers(users);

  logAuditEvent({
    userId: 'usr-super-admin',
    userName: 'Super Admin',
    userRole: 'super_admin',
    action: 'TOGGLE_USER_STATUS',
    targetType: 'user',
    targetId: userId,
    details: `Toggled user "${target.username}" status to ${newStatus}.`,
  });

  return { success: true, newStatus };
};

export const deleteSystemUser = (
  actorRole: UserRole,
  userId: string
): { success: boolean; error?: string } => {
  if (actorRole !== 'super_admin') {
    return { success: false, error: 'Permission Denied: Only Super Admin can delete accounts.' };
  }

  if (userId === 'usr-super-admin') {
    return { success: false, error: 'Security Protection: Primary Super Admin account cannot be deleted.' };
  }

  const users = getSystemUsers();
  const filtered = users.filter((u) => u.id !== userId);
  saveSystemUsers(filtered);

  logAuditEvent({
    userId: 'usr-super-admin',
    userName: 'Super Admin',
    userRole: 'super_admin',
    action: 'DELETE_USER',
    targetType: 'user',
    targetId: userId,
    details: `Deleted user account ID "${userId}".`,
  });

  return { success: true };
};
