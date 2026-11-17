// IP Detection, Validation, and Access Control Service

const IP_CACHE_KEY = 'wechs_detected_ip_v1';
let memoryCachedIp: string | null = null;

export interface DetectedIpResult {
  ip: string | null;
  source: string;
  detectedAt: string;
  error?: string;
}

const fetchWithTimeout = async (url: string, timeoutMs = 4000): Promise<Response> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    return res;
  } finally {
    clearTimeout(timer);
  }
};

export const getCachedClientIp = (): string | null => {
  if (memoryCachedIp) return memoryCachedIp;
  try {
    const stored = sessionStorage.getItem(IP_CACHE_KEY);
    if (stored) {
      memoryCachedIp = stored;
      return stored;
    }
  } catch {
    // ignore storage access issues
  }
  return null;
};

const setCachedClientIp = (ip: string): void => {
  memoryCachedIp = ip;
  try {
    sessionStorage.setItem(IP_CACHE_KEY, ip);
  } catch {
    // ignore storage access issues
  }
};

/**
 * Detects the workstation's public IP address using reliable CORS-enabled IP echo endpoints.
 */
export const detectClientIp = async (forceRefresh = false): Promise<DetectedIpResult> => {
  const now = new Date().toISOString();
  if (!forceRefresh) {
    const cached = getCachedClientIp();
    if (cached) {
      return { ip: cached, source: 'session-cache', detectedAt: now };
    }
  }

  const providers: Array<{ name: string; url: string; extract: (data: any) => string | undefined }> = [
    {
      name: 'ipify-v4',
      url: 'https://api.ipify.org?format=json',
      extract: (d) => d?.ip,
    },
    {
      name: 'ipify-v64',
      url: 'https://api64.ipify.org?format=json',
      extract: (d) => d?.ip,
    },
    {
      name: 'ipwho',
      url: 'https://ipwho.is/',
      extract: (d) => (d?.success !== false ? d?.ip : undefined),
    },
    {
      name: 'ipapi',
      url: 'https://ipapi.co/json/',
      extract: (d) => d?.ip,
    },
  ];

  for (const provider of providers) {
    try {
      const res = await fetchWithTimeout(provider.url, 3800);
      if (!res.ok) continue;
      const data = await res.json();
      const ip = provider.extract(data);
      if (typeof ip === 'string' && ip.trim().length > 0) {
        const cleanIp = ip.trim();
        setCachedClientIp(cleanIp);
        return { ip: cleanIp, source: provider.name, detectedAt: now };
      }
    } catch {
      // try next provider
    }
  }

  return {
    ip: getCachedClientIp(),
    source: 'unavailable',
    detectedAt: now,
    error: 'Unable to detect workstation IP address. Check internet connectivity and refresh.',
  };
};

// IPv4 helpers
const isValidIPv4 = (ip: string): boolean => {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) return false;
    const n = Number(part);
    return n >= 0 && n <= 255 && String(n) === part;
  });
};

const ipv4ToInt = (ip: string): number => {
  const parts = ip.split('.').map(Number);
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
};

// IPv6 basic validation
const isValidIPv6 = (ip: string): boolean => {
  if (!ip.includes(':')) return false;
  return /^[0-9a-fA-F:]+$/.test(ip) && ip.length >= 2 && ip.length <= 45;
};

/**
 * Validates exact IPv4, IPv6, IPv4 CIDR (e.g. 203.99.180.0/24), or IPv4 wildcard (e.g. 203.99.180.*).
 */
export const isValidIpOrPattern = (raw: string): boolean => {
  const val = raw.trim();
  if (!val) return false;

  // Exact IPv4
  if (isValidIPv4(val)) return true;

  // Exact IPv6
  if (isValidIPv6(val)) return true;

  // IPv4 CIDR (a.b.c.d/prefix)
  if (val.includes('/')) {
    const [base, prefixStr, ...extra] = val.split('/');
    if (extra.length > 0) return false;
    if (!isValidIPv4(base)) return false;
    if (!/^\d{1,2}$/.test(prefixStr)) return false;
    const prefix = Number(prefixStr);
    return prefix >= 0 && prefix <= 32;
  }

  // IPv4 Wildcard (e.g. 192.168.1.* or 10.0.*.*)
  if (val.includes('*')) {
    const parts = val.split('.');
    if (parts.length !== 4) return false;
    return parts.every((part) => {
      if (part === '*') return true;
      if (!/^\d{1,3}$/.test(part)) return false;
      const n = Number(part);
      return n >= 0 && n <= 255 && String(n) === part;
    });
  }

  return false;
};

/**
 * Checks whether clientIp matches any entry in allowedIps.
 */
export const isIpAllowed = (
  clientIp: string | null | undefined,
  allowedIps: string[] = []
): boolean => {
  if (!clientIp || !clientIp.trim()) return false;
  if (!Array.isArray(allowedIps) || allowedIps.length === 0) return false;

  const target = clientIp.trim().toLowerCase();

  return allowedIps.some((rawRule) => {
    const rule = rawRule.trim().toLowerCase();
    if (!rule) return false;

    // 1. Exact match (IPv4 or IPv6)
    if (target === rule) return true;

    // 2. IPv4 CIDR match
    if (rule.includes('/') && isValidIPv4(target)) {
      const [base, prefixStr] = rule.split('/');
      if (!isValidIPv4(base)) return false;
      const prefix = Number(prefixStr);
      if (Number.isNaN(prefix) || prefix < 0 || prefix > 32) return false;
      const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
      return (ipv4ToInt(target) & mask) === (ipv4ToInt(base) & mask);
    }

    // 3. IPv4 Wildcard match
    if (rule.includes('*') && isValidIPv4(target)) {
      const targetParts = target.split('.');
      const ruleParts = rule.split('.');
      if (targetParts.length !== 4 || ruleParts.length !== 4) return false;
      return ruleParts.every((rp, i) => rp === '*' || rp === targetParts[i]);
    }

    return false;
  });
};

export const parseIpListInput = (raw: string): string[] => {
  const parts = raw
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return Array.from(new Set(parts));
};
