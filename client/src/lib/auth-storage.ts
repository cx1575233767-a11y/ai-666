import { config } from './config';

const TOKEN_KEYS = Array.from(new Set([config.auth.tokenKey, 'auth_token', 'token']));
const USER_KEYS = Array.from(new Set([config.auth.userKey, 'user']));

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function migrateValue(preferredKey: string, keys: string[]): string | null {
  if (!isBrowser()) return null;

  for (const key of keys) {
    const value = window.localStorage.getItem(key);
    if (value) {
      if (key !== preferredKey) {
        window.localStorage.setItem(preferredKey, value);
        window.localStorage.removeItem(key);
      }
      return value;
    }
  }

  return null;
}

export function getAuthToken(): string | null {
  return migrateValue(config.auth.tokenKey, TOKEN_KEYS);
}

export function setAuthToken(token: string): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(config.auth.tokenKey, token);
  TOKEN_KEYS.filter((key) => key !== config.auth.tokenKey).forEach((key) => {
    if (key !== config.auth.tokenKey) {
      window.localStorage.removeItem(key);
    }
  });
}

export function clearAuthToken(): void {
  if (!isBrowser()) return;
  TOKEN_KEYS.forEach((key) => window.localStorage.removeItem(key));
}

export function getStoredUser<T = unknown>(): T | null {
  const serialized = migrateValue(config.auth.userKey, USER_KEYS);
  if (!serialized) return null;

  try {
    return JSON.parse(serialized) as T;
  } catch {
    return null;
  }
}

export function setStoredUser(user: unknown): void {
  if (!isBrowser()) return;
  if (user === null || user === undefined) {
    clearStoredUser();
    return;
  }

  window.localStorage.setItem(config.auth.userKey, JSON.stringify(user));
  USER_KEYS.filter((key) => key !== config.auth.userKey).forEach((key) => {
    if (key !== config.auth.userKey) {
      window.localStorage.removeItem(key);
    }
  });
}

export function clearStoredUser(): void {
  if (!isBrowser()) return;
  USER_KEYS.forEach((key) => window.localStorage.removeItem(key));
}

export function clearSession(): void {
  clearAuthToken();
  clearStoredUser();
}
