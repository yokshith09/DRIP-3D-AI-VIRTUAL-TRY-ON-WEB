import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export interface StoredUserRecord {
  id: string;
  email: string;
  passwordHash: string;
  created_at: string;
  tryons_used: number;
  tokenVersion: number;
}

export interface SafeAuthUser {
  id: string;
  email: string;
  created_at: string;
  user_metadata: {
    tryons_used: number;
  };
  tokenVersion: number;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number = 400) {
    super(message);
    this.status = status;
  }
}

const DATA_DIR = path.join(process.cwd(), '.data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// ponytail: file-backed JSON user store fits single-node local/server instances cleanly; migrate to Postgres when horizontally scaling across stateless workers.
function readUsers(): StoredUserRecord[] {
  try {
    if (!fs.existsSync(USERS_FILE)) return [];
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUserRecord[]): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpFile = `${USERS_FILE}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmpFile, JSON.stringify(users, null, 2), 'utf8');
  fs.renameSync(tmpFile, USERS_FILE);
}

export function normalizeEmail(email: string): string {
  return String(email || '').trim().toLowerCase();
}

export function validateCredentialsInput(emailRaw: unknown, passwordRaw: unknown): { email: string; password: string } {
  if (typeof emailRaw !== 'string' || typeof passwordRaw !== 'string') {
    throw new AuthError('Email and password are required.', 400);
  }
  const email = normalizeEmail(emailRaw);
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email) || email.length > 254) {
    throw new AuthError('Please enter a valid email address.', 400);
  }
  if (passwordRaw.length < 6) {
    throw new AuthError('Password must be at least 6 characters.', 400);
  }
  if (passwordRaw.length > 128) {
    throw new AuthError('Password is too long.', 400);
  }
  return { email, password: passwordRaw };
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derived = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derived.length) return false;
    return crypto.timingSafeEqual(keyBuf, derived);
  } catch {
    return false;
  }
}

export function toSafeUser(record: StoredUserRecord): SafeAuthUser {
  return {
    id: record.id,
    email: record.email,
    created_at: record.created_at,
    user_metadata: {
      tryons_used: record.tryons_used || 0,
    },
    tokenVersion: record.tokenVersion ?? 1,
  };
}

export function registerUser(emailRaw: string, passwordRaw: string): SafeAuthUser {
  const { email, password } = validateCredentialsInput(emailRaw, passwordRaw);
  const users = readUsers();
  if (users.some((u) => u.email === email)) {
    throw new AuthError('An account with this email already exists. Please sign in instead.', 409);
  }

  const record: StoredUserRecord = {
    id: crypto.randomUUID(),
    email,
    passwordHash: hashPassword(password),
    created_at: new Date().toISOString(),
    tryons_used: 0,
    tokenVersion: 1,
  };

  users.push(record);
  writeUsers(users);
  return toSafeUser(record);
}

export function authenticateUser(emailRaw: string, passwordRaw: string): SafeAuthUser | null {
  if (typeof emailRaw !== 'string' || typeof passwordRaw !== 'string') return null;
  const email = normalizeEmail(emailRaw);
  if (!email || !passwordRaw) return null;

  const users = readUsers();
  const user = users.find((u) => u.email === email);
  if (!user) return null;

  return verifyPasswordHash(passwordRaw, user.passwordHash) ? toSafeUser(user) : null;
}

export function getStoredUserById(id: string): SafeAuthUser | null {
  const users = readUsers();
  const user = users.find((u) => u.id === id);
  return user ? toSafeUser(user) : null;
}

export function updateUserPassword(emailRaw: string, currentPassword: string, newPassword: string): SafeAuthUser {
  const { email } = validateCredentialsInput(emailRaw, newPassword);
  const users = readUsers();
  const idx = users.findIndex((u) => u.email === email);
  if (idx === -1) {
    throw new AuthError('User account not found.', 404);
  }
  if (!verifyPasswordHash(currentPassword, users[idx].passwordHash)) {
    throw new AuthError('Current password is incorrect.', 401);
  }

  users[idx].passwordHash = hashPassword(newPassword);
  users[idx].tokenVersion = (users[idx].tokenVersion ?? 1) + 1;
  writeUsers(users);
  return toSafeUser(users[idx]);
}

export function bumpTokenVersion(userId: string): SafeAuthUser | null {
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  users[idx].tokenVersion = (users[idx].tokenVersion ?? 1) + 1;
  writeUsers(users);
  return toSafeUser(users[idx]);
}

export function incrementUserTryOns(userId: string): void {
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return;
  users[idx].tryons_used = (users[idx].tryons_used || 0) + 1;
  writeUsers(users);
}

export function listSafeUsers() {
  return readUsers().map((u) => ({
    id: u.id,
    email: u.email,
    created_at: u.created_at,
    tryons_used: u.tryons_used || 0,
  }));
}
