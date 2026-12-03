import { SystemUser, UserSession, UserRole } from '../types';
import { logAuditEvent } from './auditService';
import { OFFICER_ACCOUNTS } from '../data/initialData';
import { getCachedClientIp, isIpAllowed, isValidIpOrPattern } from './ipService';

const USERS_STORAGE_KEY = 'wechs_system_users_v2';
const SESSION_STORAGE_KEY = 'wechs_auth_session_v2';

// Helper: Determine whether an account requires IP verification to log in
// Super Admin can always access the system from any IP address.
// Admin and all Transfer Officer accounts are strictly IP-based.
export const requiresIpCheck = (user: Pick<SystemUser, 'role' | 'ipRestrictionEnabled'>): boolean => {
  if (user.role === 'super_admin') {
    return false;
  }
  if (user.role === 'admin' || user.role === 'transfer_officer') {
    return true;
  }
  return Boolean(user.ipRestrictionEnabled);
};

// Normalize legacy user records loaded from localStorage
const normalizeUser = (u: SystemUser): SystemUser => ({
  ...u,
  allowedIps:
    u.role === 'super_admin'
      ? []
      : Array.isArray(u.allowedIps)
      ? u.allowedIps.map((ip) => ip.trim()).filter(Boolean)
      : [],
  ipRestrictionEnabled:
    u.role === 'super_admin'
      ? false
      : u.role === 'admin' || u.role === 'transfer_officer'
      ? true
      : Boolean(u.ipRestrictionEnabled),
});

// Initial pre-configured accounts with secure default credentials & IP-based rules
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
    allowedIps: [],
    ipRestrictionEnabled: false,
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
    allowedIps: [],
    ipRestrictionEnabled: true,
    status: 'active',
    createdAt: '2025-01-05T00:00:00Z',
    lastLoginAt: '2026-11-06T08:30:00Z',
  },
  {
    id: 'usr-transfer-manager',
    username: 'transfermanager',
    email: 'manager@wechs.multan.pk',
    name: 'Mian Khalid Mehmood (Transfer Manager)',
    role: 'transfer_manager',
    accountLabel: 'Transfer Manager Desk',
    phone: '0300-6300099',
    roomNo: 'Directorate Wing Room 105',
    designation: 'Transfer Manager WECHS Phase III',
    passwordHash: 'Manager@123',
    allowedIps: [],
    ipRestrictionEnabled: false,
    status: 'active',
    createdAt: '2025-01-08T00:00:00Z',
    lastLoginAt: '2026-11-06T08:45:00Z',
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
    allowedIps: [],
    ipRestrictionEnabled: true,
    status: 'active' as const,
    createdAt: '2025-01-10T00:00:00Z',
    lastLoginAt: '2026-11-06T09:00:00Z',
  })),
];

const REMOVED_OFFICER_ACCOUNTS = new Set(['account3', 'account4', 'account5', 'account6']);
const REMOVED_OFFICER_USER_IDS = new Set([
  'usr-officer-3',
  'usr-officer-4',
  'usr-officer-5',
  'usr-officer-6',
]);

export const getSystemUsers = (): SystemUser[] => {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      saveSystemUsers(DEFAULT_SYSTEM_USERS);
      localStorage.setItem('wechs_tm_seeded_v1', '1');
      localStorage.setItem('wechs_cleanup_accounts_3_6_v1', '1');
      return DEFAULT_SYSTEM_USERS;
    }
    const parsed: SystemUser[] = JSON.parse(raw);
    let normalized = parsed.map(normalizeUser);
    let changed = false;

    // One-time seed for Transfer Manager account in existing browser sessions
    const tmSeeded = localStorage.getItem('wechs_tm_seeded_v1');
    if (!tmSeeded) {
      const tmDefault = DEFAULT_SYSTEM_USERS.find((u) => u.id === 'usr-transfer-manager');
      if (tmDefault && !normalized.some((u) => u.id === tmDefault.id || u.role === 'transfer_manager')) {
        const adminIdx = normalized.findIndex((u) => u.role === 'admin');
        const insertAt = adminIdx >= 0 ? adminIdx + 1 : 1;
        normalized = [
          ...normalized.slice(0, insertAt),
          tmDefault,
          ...normalized.slice(insertAt),
        ];
        changed = true;
      }
      localStorage.setItem('wechs_tm_seeded_v1', '1');
    }

    // Remove Account 3, 4, 5, 6 officer accounts from existing browser storage
    const cleanedFlag = localStorage.getItem('wechs_cleanup_accounts_3_6_v1');
    const hasRemovedAccounts = normalized.some(
      (u) =>
        REMOVED_OFFICER_USER_IDS.has(u.id) ||
        (u.accountId && REMOVED_OFFICER_ACCOUNTS.has(u.accountId))
    );
    if (!cleanedFlag || hasRemovedAccounts) {
      if (hasRemovedAccounts) {
        normalized = normalized.filter(
          (u) =>
            !REMOVED_OFFICER_USER_IDS.has(u.id) &&
            !(u.accountId && REMOVED_OFFICER_ACCOUNTS.has(u.accountId))
        );
        changed = true;
      }
      localStorage.setItem('wechs_cleanup_accounts_3_6_v1', '1');
    }

    if (changed) {
      saveSystemUsers(normalized);
    }

    return normalized;
  } catch (err) {
    console.error('Error reading system users:', err);
    return DEFAULT_SYSTEM_USERS;
  }
};

export const saveSystemUsers = (users: SystemUser[]): void => {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users.map(normalizeUser)));
  } catch (err) {
    console.error('Error saving system users:', err);
  }
};

export const getStoredSession = (): UserSession | null => {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed: UserSession = JSON.parse(raw);
      if (
        REMOVED_OFFICER_USER_IDS.has(parsed.id) ||
        (parsed.accountId && REMOVED_OFFICER_ACCOUNTS.has(parsed.accountId))
      ) {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        return null;
      }
      return parsed;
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

// Authenticate user credentials securely with IP-based access control
export const login = (
  usernameOrEmail: string,
  passwordPlain: string,
  clientIp?: string | null
): { success: boolean; session?: UserSession; error?: string; ipBlocked?: boolean } => {
  const cleanInput = usernameOrEmail.trim().toLowerCase();
  const cleanPass = passwordPlain.trim();
  const effectiveIp = (clientIp ?? getCachedClientIp() ?? '').trim() || null;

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
      ipAddress: effectiveIp || 'Unknown IP',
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
      ipAddress: effectiveIp || 'Unknown IP',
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
      ipAddress: effectiveIp || 'Unknown IP',
      details: `Incorrect password attempt for user "${user.username}".`,
    });
    return { success: false, error: 'Invalid password. Please check your password and try again.' };
  }

  // IP-Based Access Enforcement (Mandatory for Admin & all Transfer Officers; Super Admin unrestricted)
  if (requiresIpCheck(user)) {
    const allowedList = user.allowedIps || [];

    if (!effectiveIp) {
      logAuditEvent({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: 'FAILED_LOGIN',
        targetType: 'auth',
        ipAddress: 'Unverified IP',
        details: `Login blocked for "${user.username}" (${user.role}): Workstation IP could not be verified.`,
      });
      return {
        success: false,
        ipBlocked: true,
        error:
          'IP Verification Failed: Could not verify your workstation network address. Please check internet connectivity and try again.',
      };
    }

    if (allowedList.length === 0) {
      logAuditEvent({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: 'FAILED_LOGIN',
        targetType: 'auth',
        ipAddress: effectiveIp,
        details: `Login blocked for "${user.username}" (${user.role}) from IP ${effectiveIp}: No authorized IP addresses assigned to this account yet.`,
      });
      return {
        success: false,
        ipBlocked: true,
        error: `IP Access Denied: No authorized IP address has been assigned to "${user.username}". Contact the Super Admin to authorize your terminal.`,
      };
    }

    if (!isIpAllowed(effectiveIp, allowedList)) {
      logAuditEvent({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: 'FAILED_LOGIN',
        targetType: 'auth',
        ipAddress: effectiveIp,
        details: `Login blocked for "${user.username}" (${user.role}) from unauthorized IP ${effectiveIp}. Allowed IP(s): ${allowedList.join(', ')}.`,
      });
      return {
        success: false,
        ipBlocked: true,
        error: `IP Access Denied: This terminal is not authorized for "${user.username}". Admin and Officer accounts can only log in from their assigned IP address(es).`,
      };
    }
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
    loginIp: effectiveIp || 'Direct Executive Terminal',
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
    ipAddress: effectiveIp || 'Direct Executive Terminal',
    details: `Successful login as ${user.role} (${user.name}) from IP ${effectiveIp || 'Unknown'}. Session token issued.`,
  });

  return { success: true, session };
};

// Verify that an active restored session is still authorized on the current IP
export const validateSessionIpAccess = (
  session: UserSession,
  currentIp: string | null
): { valid: boolean; reason?: string } => {
  const users = getSystemUsers();
  const user = users.find((u) => u.id === session.id);

  if (!user) {
    return { valid: false, reason: 'Account no longer exists.' };
  }
  if (user.status !== 'active') {
    return { valid: false, reason: 'Account has been deactivated by Super Admin.' };
  }
  if (requiresIpCheck(user)) {
    if (!currentIp) {
      return {
        valid: false,
        reason: 'Unable to verify your workstation IP address for this IP-restricted account.',
      };
    }
    if (!isIpAllowed(currentIp, user.allowedIps || [])) {
      return {
        valid: false,
        reason: `Session terminated: Your IP address (${currentIp}) is not authorized for "${user.username}".`,
      };
    }
  }
  return { valid: true };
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
      ipAddress: currentSession.loginIp || getCachedClientIp() || 'Terminal',
      details: `User logged out of terminal.`,
    });
  }
  clearSession();
};

// RBAC: Check page/tab authorization
export const canAccessTab = (role: UserRole, tab: string): boolean => {
  if (role === 'transfer_manager') {
    return tab === 'dashboard' || tab === 'transfer-manager' || tab === 'file-certificate';
  }

  switch (tab) {
    case 'dashboard':
    case 'transfer-schedule':
    case 'quick-verify':
    case 'sms-logs':
      return true;

    case 'transfer-manager':
      return true; // Every account views Saved Transfer Deed identically

    case 'file-certificate':
      return true;

    case 'files-list':
    case 'add-file':
      return role === 'super_admin' || role === 'admin';

    case 'transfer-application':
      return true;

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

  const isSuperAdminAccount = newUser.role === 'super_admin';
  const cleanedIps = isSuperAdminAccount
    ? []
    : Array.from(new Set((newUser.allowedIps || []).map((ip) => ip.trim()).filter(Boolean)));
  for (const ip of cleanedIps) {
    if (!isValidIpOrPattern(ip)) {
      return {
        success: false,
        error: `Invalid IP address or pattern: "${ip}". Use IPv4 (e.g. 203.99.180.10), CIDR (203.99.180.0/24), wildcard (203.99.180.*), or IPv6.`,
      };
    }
  }

  const created: SystemUser = normalizeUser({
    ...newUser,
    allowedIps: cleanedIps,
    ipRestrictionEnabled:
      isSuperAdminAccount
        ? false
        : newUser.role === 'transfer_manager'
        ? Boolean(newUser.ipRestrictionEnabled)
        : true,
    id: `usr-${Date.now()}`,
    createdAt: new Date().toISOString(),
  });

  saveSystemUsers([...users, created]);

  logAuditEvent({
    userId: 'usr-super-admin',
    userName: 'Super Admin',
    userRole: 'super_admin',
    action: 'CREATE_USER',
    targetType: 'user',
    targetId: created.id,
    details: `Created user account "${created.username}" (${created.role}) with allowed IPs: ${
      created.allowedIps?.length ? created.allowedIps.join(', ') : 'None assigned'
    }.`,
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

  if (updates.allowedIps) {
    const cleanedIps = Array.from(
      new Set(updates.allowedIps.map((ip) => ip.trim()).filter(Boolean))
    );
    for (const ip of cleanedIps) {
      if (!isValidIpOrPattern(ip)) {
        return {
          success: false,
          error: `Invalid IP address or pattern: "${ip}".`,
        };
      }
    }
    updates.allowedIps = cleanedIps;
  }

  const merged = normalizeUser({ ...users[index], ...updates });

  users[index] = merged;
  saveSystemUsers(users);

  logAuditEvent({
    userId: 'usr-super-admin',
    userName: 'Super Admin',
    userRole: 'super_admin',
    action: 'UPDATE_USER',
    targetType: 'user',
    targetId: userId,
    details: `Updated details for user "${users[index].username}" (Allowed IPs: ${
      merged.allowedIps?.length ? merged.allowedIps.join(', ') : 'None'
    }).`,
  });

  return { success: true };
};

export const updateUserAllowedIps = (
  actorRole: UserRole,
  userId: string,
  allowedIps: string[],
  ipRestrictionEnabled?: boolean
): { success: boolean; error?: string } => {
  if (actorRole !== 'super_admin') {
    return { success: false, error: 'Permission Denied: Only Super Admin can manage IP addresses.' };
  }

  const users = getSystemUsers();
  const index = users.findIndex((u) => u.id === userId);
  if (index === -1) {
    return { success: false, error: 'User account not found.' };
  }

  const cleanedIps = Array.from(new Set(allowedIps.map((ip) => ip.trim()).filter(Boolean)));
  for (const ip of cleanedIps) {
    if (!isValidIpOrPattern(ip)) {
      return {
        success: false,
        error: `Invalid IP format: "${ip}". Supported: IPv4 (203.99.180.10), CIDR (203.99.180.0/24), Wildcard (203.99.180.*), or IPv6.`,
      };
    }
  }

  const target = users[index];
  if (target.role === 'super_admin') {
    return {
      success: false,
      error: 'Super Admin accounts have unrestricted access from any IP address.',
    };
  }

  const nextRestricted =
    target.role === 'transfer_manager'
      ? ipRestrictionEnabled ?? target.ipRestrictionEnabled ?? cleanedIps.length > 0
      : true;

  users[index] = normalizeUser({
    ...target,
    allowedIps: cleanedIps,
    ipRestrictionEnabled: nextRestricted,
  });
  saveSystemUsers(users);

  logAuditEvent({
    userId: 'usr-super-admin',
    userName: 'Super Admin',
    userRole: 'super_admin',
    action: 'UPDATE_USER',
    targetType: 'user',
    targetId: userId,
    details: `Updated allowed IP addresses for "${target.username}" (${target.role}): [${
      cleanedIps.length > 0 ? cleanedIps.join(', ') : 'None'
    }].`,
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
