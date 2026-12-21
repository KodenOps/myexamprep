const DEVICE_KEY_STORAGE = 'myexamprep:device-key:v1';

function fallbackId(): string {
  const random = Math.random().toString(36).slice(2);
  return `dev-${Date.now().toString(36)}-${random}${Math.random().toString(36).slice(2)}`;
}

/** A stable anonymous key for this browser. It is stored locally and sent in the x-device-key header. */
export function getOrCreateDeviceKey(): string {
  try {
    const existing = window.localStorage.getItem(DEVICE_KEY_STORAGE);
    if (existing && existing.length >= 16) return existing;
    const created = crypto.randomUUID ? `dev-${crypto.randomUUID()}` : fallbackId();
    window.localStorage.setItem(DEVICE_KEY_STORAGE, created);
    return created;
  } catch {
    if (!memoryKey) memoryKey = fallbackId();
    return memoryKey;
  }
}

let memoryKey: string | null = null;

export function shortDeviceCode(key: string): string {
  const clean = key.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const tail = clean.slice(-8);
  return `${tail.slice(0, 4)}-${tail.slice(4, 8)}`;
}

export async function sha256Hex(input: string): Promise<string> {
  if (globalThis.crypto?.subtle) {
    const bytes = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }
  // Tiny fallback only used in very old browsers. It is not used for secrets.
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (Math.imul(31, hash) + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash).toString(16).padStart(16, '0');
}

/** A privacy-safe browser fingerprint. Only the hash is kept, never the raw values. */
export async function computeFingerprint(): Promise<string> {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const parts = [
    nav.userAgent,
    nav.language,
    nav.languages?.join(',') ?? '',
    nav.platform ?? '',
    String(nav.hardwareConcurrency ?? ''),
    String(nav.deviceMemory ?? ''),
    String(screen.width),
    String(screen.height),
    String(screen.colorDepth),
    Intl.DateTimeFormat().resolvedOptions().timeZone ?? '',
    String(new Date().getTimezoneOffset()),
  ];
  return sha256Hex(`myexamprep:fp:${parts.join('|')}`);
}

/** Hashes the device's public IP so accounts from the same network can be linked without storing the raw IP. */
export async function computeHashedIp(): Promise<string | null> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 4500);
  try {
    const response = await fetch('https://api.ipify.org?format=json', { signal: controller.signal });
    if (!response.ok) return null;
    const data = (await response.json()) as { ip?: string };
    if (!data.ip) return null;
    return sha256Hex(`myexamprep:ip:${data.ip}`);
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
}
