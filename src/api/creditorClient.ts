import { API_BASE_URL } from '@/config/env';

export class ApiError extends Error {
  status: number;
  errors?: unknown;

  constructor(message: string, status: number, errors?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

function joinUrl(path: string) {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${p}`;
}

type JsonEnvelope<T> = {
  success: boolean;
  message?: string;
  data?: T;
  errors?: unknown;
};

async function parseJson(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return {};
  }
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit & { skipAuth?: boolean } = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body != null) {
    headers.set('Content-Type', 'application/json');
  }
  if (!init.skipAuth) {
    const token = localStorage.getItem('access-token');
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(joinUrl(path), { ...init, headers });
  const body = (await parseJson(res)) as JsonEnvelope<T>;

  if (!res.ok) {
    throw new ApiError(
      typeof body.message === 'string' ? body.message : res.statusText || 'Request failed',
      res.status,
      body.errors,
    );
  }

  if (body && typeof body === 'object' && 'success' in body && body.success === false) {
    throw new ApiError(
      typeof body.message === 'string' ? body.message : 'Request failed',
      res.status,
      body.errors,
    );
  }

  return body as T;
}

/** Login returns `{ success, data: user }` where `data` is the creditor document + `token`. */
export async function loginCreditor(email: string, password: string) {
  type LoginData = Record<string, unknown> & { token?: string };
  const json = await apiRequest<JsonEnvelope<LoginData>>('/v2/creditor/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
    skipAuth: true,
  });
  if (!json.data) throw new ApiError('Invalid login response', 500);
  return json.data;
}

export async function logoutCreditor(id: string) {
  await apiRequest<JsonEnvelope<Record<string, never>>>('/v2/creditor/logout', {
    method: 'POST',
    body: JSON.stringify({ id }),
    skipAuth: true,
  });
}

export async function updateProfile(body: Record<string, unknown>) {
  const json = await apiRequest<JsonEnvelope<Record<string, unknown>>>('/v2/creditor/api/profile', {
    method: 'PUT',
    body: JSON.stringify(body),
  });
  return json.data ?? {};
}

export async function listDebtors() {
  const json = await apiRequest<JsonEnvelope<unknown[]>>('/v2/creditor/api/debtor', {
    method: 'GET',
  });
  return Array.isArray(json.data) ? json.data : [];
}

export async function createDebtor(body: Record<string, unknown>) {
  const json = await apiRequest<JsonEnvelope<Record<string, unknown>>>('/v2/creditor/api/debtor', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return json.data ?? {};
}

export async function updateDebtor(id: string, body: Record<string, unknown>) {
  const json = await apiRequest<JsonEnvelope<Record<string, unknown>>>(
    `/v2/creditor/api/debtor/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(body),
    },
  );
  return json.data ?? {};
}

export async function listActivePapers() {
  const json = await apiRequest<JsonEnvelope<unknown[]>>('/v2/creditor/api/transaction', {
    method: 'GET',
  });
  return Array.isArray(json.data) ? json.data : [];
}

export async function createTransaction(body: Record<string, unknown>) {
  const json = await apiRequest<JsonEnvelope<Record<string, unknown>>>(
    '/v2/creditor/api/transaction',
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
  );
  return json.data ?? {};
}
