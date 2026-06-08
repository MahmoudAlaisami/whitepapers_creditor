import type { User } from '@/types';

const CUSER_KEY = 'Cuser';
const ACCESS_TOKEN_KEY = 'access-token';

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(CUSER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

/** Persist session after login: JWT + creditor profile (without token in `Cuser`). */
export function persistCreditorSession(user: Record<string, unknown>) {
  const token = user.token;
  if (typeof token === 'string' && token.length > 0) {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  }
  const { token: _t, password: _p, ...rest } = user;
  localStorage.setItem(CUSER_KEY, JSON.stringify(rest));
}

export function updateStoredUser(partial: Record<string, unknown>) {
  const prev = getStoredUser() as Record<string, unknown> | null;
  const next = { ...(prev ?? {}), ...partial };
  delete next.token;
  delete next.password;
  localStorage.setItem(CUSER_KEY, JSON.stringify(next));
}
