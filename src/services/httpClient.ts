import { ApiError, type ApiResponse } from '../types/api';
import { syncServerTime } from '../utils/serverTime';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:3000'
).replace(/\/+$/, '');

const TOKEN_STORAGE_KEY = 'nhip_auth_token';

type UnauthorizedHandler = (code?: string, message?: string) => void;
type ForbiddenHandler = (message: string) => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;
let forbiddenHandler: ForbiddenHandler | null = null;
let unauthorizedTriggered = false;

export function registerAuthHandlers(handlers: {
  onUnauthorized: UnauthorizedHandler;
  onForbidden: ForbiddenHandler;
}): void {
  unauthorizedHandler = handlers.onUnauthorized;
  forbiddenHandler = handlers.onForbidden;
}

export function resetUnauthorizedGuard(): void {
  unauthorizedTriggered = false;
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      unauthorizedTriggered = false;
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  auth?: boolean;
  signal?: AbortSignal;
  allowSuccessFalse?: boolean;
}

function extractErrorCode(data: unknown): string | undefined {
  if (data && typeof data === 'object' && 'code' in data) {
    const code = (data as { code?: unknown }).code;
    if (typeof code === 'string') return code;
  }
  return undefined;
}

function maybeSyncServerTime(data: unknown): void {
  if (data && typeof data === 'object' && 'serverTime' in data) {
    const serverTime = (data as { serverTime?: unknown }).serverTime;
    if (typeof serverTime === 'string') {
      syncServerTime(serverTime);
    }
  }
}

export async function requestEnvelope<T>(
  path: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const {
    method = 'GET',
    body,
    auth = true,
    signal,
    allowSuccessFalse = false,
  } = options;

  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new ApiError(
      'Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng và thử lại.',
      0,
      'NETWORK_ERROR'
    );
  }

  let json: ApiResponse<T> | null = null;
  try {
    json = (await response.json()) as ApiResponse<T>;
  } catch {
    json = null;
  }

  if (json?.data) {
    maybeSyncServerTime(json.data);
  }

  const errorCode = extractErrorCode(json?.data);
  const message =
    json?.message ||
    (response.status >= 500
      ? 'Máy chủ đang gặp sự cố. Vui lòng thử lại sau.'
      : 'Yêu cầu không thành công.');

  if (response.status === 401) {
    const isAuthErrorCode =
      !errorCode ||
      errorCode === 'AUTH_REQUIRED' ||
      errorCode === 'TOKEN_EXPIRED' ||
      errorCode === 'TOKEN_INVALID';

    if (auth && isAuthErrorCode && unauthorizedHandler && !unauthorizedTriggered) {
      unauthorizedTriggered = true;
      unauthorizedHandler(errorCode, message);
    }
    throw new ApiError(message, 401, errorCode || 'AUTH_REQUIRED', json?.data);
  }

  if (response.status === 403) {
    const forbiddenMsg =
      errorCode === 'FORBIDDEN'
        ? message || 'Bạn không có quyền truy cập tài nguyên này.'
        : message;
    if (forbiddenHandler) {
      forbiddenHandler(forbiddenMsg);
    }
    throw new ApiError(forbiddenMsg, 403, errorCode || 'FORBIDDEN', json?.data);
  }

  if (!response.ok) {
    throw new ApiError(message, response.status, errorCode, json?.data);
  }

  if (!json) {
    throw new ApiError('Phản hồi từ máy chủ không hợp lệ.', response.status);
  }

  if (!json.success && !allowSuccessFalse) {
    throw new ApiError(
      json.message || 'Thao tác không thành công.',
      json.statusCode || response.status,
      errorCode,
      json.data
    );
  }

  return json;
}

export async function requestData<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const envelope = await requestEnvelope<T>(path, options);
  return envelope.data;
}
