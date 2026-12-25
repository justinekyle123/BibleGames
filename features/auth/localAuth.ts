import { PublicUserAccount, UserAccountRow } from '@/features/persistence/schema';

const ACCOUNTS_KEY = 'covenant_local_accounts_v1';
const ACTIVE_SESSION_KEY = 'covenant_active_account_id_v1';

export interface AuthResult {
  ok: boolean;
  account?: PublicUserAccount;
  error?: string;
}

function toPublicAccount(row: UserAccountRow): PublicUserAccount {
  return {
    id: row.id,
    profile_id: row.profile_id,
    username: row.username,
    email: row.email,
    display_name: row.display_name,
    created_at: row.created_at,
    last_login_at: row.last_login_at,
  };
}

function readAccounts(): UserAccountRow[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UserAccountRow[]) : [];
  } catch {
    return [];
  }
}

function writeAccounts(rows: UserAccountRow[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(rows));
  } catch {
    // ignore quota errors
  }
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateSaltHex(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint8Array(16);
    crypto.getRandomValues(buf);
    return bytesToHex(buf);
  }
  let out = '';
  for (let i = 0; i < 32; i++) {
    out += Math.floor(Math.random() * 16).toString(16);
  }
  return out;
}

function fallbackHash(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const partA = (h1 >>> 0).toString(16).padStart(8, '0');
  const partB = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${partA}${partB}${partA}${partB}${partA}${partB}${partA}${partB}`;
}

async function hashPassword(password: string, saltHex: string): Promise<string> {
  const combined = `${saltHex}:${password}:covenant_local_v1`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(combined);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return bytesToHex(new Uint8Array(digest));
  }
  return fallbackHash(combined);
}

export function getActiveLocalAccount(): PublicUserAccount | null {
  if (typeof window === 'undefined') return null;
  try {
    const activeId = window.localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!activeId) return null;
    const match = readAccounts().find((a) => a.id === activeId);
    return match ? toPublicAccount(match) : null;
  } catch {
    return null;
  }
}

export function listLocalAccounts(): PublicUserAccount[] {
  return readAccounts().map(toPublicAccount);
}

export function setActiveLocalSession(accountId: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (accountId) {
      window.localStorage.setItem(ACTIVE_SESSION_KEY, accountId);
    } else {
      window.localStorage.removeItem(ACTIVE_SESSION_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function signOutLocalAccount(): void {
  setActiveLocalSession(null);
}

export async function signUpLocalAccount(input: {
  displayName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}): Promise<AuthResult> {
  const displayName = input.displayName.trim().slice(0, 24);
  const username = input.username.trim().toLowerCase();
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!displayName) {
    return { ok: false, error: 'Please enter a display name.' };
  }
  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    return {
      ok: false,
      error: 'Username must be 3–20 characters using letters, numbers, or underscores.',
    };
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Please enter a valid email address or leave it blank.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }
  if (password !== input.confirmPassword) {
    return { ok: false, error: 'Passwords do not match.' };
  }

  const accounts = readAccounts();
  if (accounts.some((a) => a.username === username)) {
    return { ok: false, error: 'That username is already registered on this device.' };
  }
  if (email && accounts.some((a) => a.email === email)) {
    return { ok: false, error: 'That email is already registered on this device.' };
  }

  const salt = generateSaltHex();
  const hash = await hashPassword(password, salt);
  const now = new Date().toISOString();
  const suffix = `${Date.now().toString(36)}_${salt.slice(0, 6)}`;
  const newAccount: UserAccountRow = {
    id: `acct_${suffix}`,
    profile_id: `profile_${suffix}`,
    username,
    email: email || null,
    display_name: displayName,
    password_salt: salt,
    password_hash: hash,
    created_at: now,
    last_login_at: now,
  };

  writeAccounts([newAccount, ...accounts]);
  setActiveLocalSession(newAccount.id);

  return { ok: true, account: toPublicAccount(newAccount) };
}

export async function signInLocalAccount(input: {
  identifier: string;
  password: string;
}): Promise<AuthResult> {
  const identifier = input.identifier.trim().toLowerCase();
  const password = input.password;

  if (!identifier) {
    return { ok: false, error: 'Enter your username or email.' };
  }
  if (!password) {
    return { ok: false, error: 'Enter your password.' };
  }

  const accounts = readAccounts();
  const found = accounts.find(
    (a) => a.username === identifier || (a.email !== null && a.email === identifier)
  );
  if (!found) {
    return { ok: false, error: 'No account found with that username or email.' };
  }

  const hash = await hashPassword(password, found.password_salt);
  if (hash !== found.password_hash) {
    return { ok: false, error: 'Incorrect password. Please try again.' };
  }

  const now = new Date().toISOString();
  const updated = accounts.map((a) =>
    a.id === found.id ? { ...a, last_login_at: now } : a
  );
  writeAccounts(updated);
  setActiveLocalSession(found.id);

  return { ok: true, account: toPublicAccount({ ...found, last_login_at: now }) };
}

export function syncAccountDisplayName(accountId: string, displayName: string): PublicUserAccount | null {
  const cleanName = displayName.trim().slice(0, 24);
  if (!cleanName) return null;
  const accounts = readAccounts();
  let updatedAccount: UserAccountRow | null = null;
  const next = accounts.map((a) => {
    if (a.id !== accountId) return a;
    updatedAccount = { ...a, display_name: cleanName };
    return updatedAccount;
  });
  if (!updatedAccount) return null;
  writeAccounts(next);
  return toPublicAccount(updatedAccount);
}
