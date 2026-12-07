import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Địa chỉ backend.
 * Ưu tiên: EXPO_PUBLIC_API_BASE_URL -> IP suy ra từ hostUri của Expo Go
 * -> localhost/10.0.2.2. Nhờ đó điện thoại chạy Expo Go cùng wifi không phải
 * nhập IP thủ công.
 */
function resolveBaseUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (fromEnv) return fromEnv.replace(/\/+$/, '');

  const hostUri =
    Constants?.expoConfig?.hostUri ||
    Constants?.manifest2?.extra?.expoGo?.debuggerHost ||
    String(Constants?.linkingUri || '').replace(/^https?:\/\/([^/]+).*$/, '$1');

  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}:8080`;
    }
  }

  if (Platform.OS === 'android') return 'http://10.0.2.2:8080';
  return 'http://localhost:8080';
}

export const API_BASE_URL = resolveBaseUrl();

/** Lỗi API kèm HTTP status + lỗi từng field để hiển thị lên form. */
export class ApiError extends Error {
  constructor(message, { status = 0, code, fieldErrors } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors || {};
  }

  get isNetwork() {
    return this.status === 0;
  }

  get isUnauthorized() {
    return this.status === 401;
  }
}

let authToken = null;

export function setAuthToken(token) {
  authToken = token;
}

export function getAuthToken() {
  return authToken;
}

function buildUrl(path, params) {
  const base = `${API_BASE_URL}${path}`;
  if (!params) return base;
  const qs = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
  return qs ? `${base}?${qs}` : base;
}

async function request(path, { method = 'GET', body, params, auth = true } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth && authToken) headers.Authorization = `Bearer ${authToken}`;

  let res;
  try {
    res = await fetch(buildUrl(path, params), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      `Không kết nối được server (${API_BASE_URL}). Kiểm tra backend đang chạy và thiết bị cùng mạng wifi.`,
      { status: 0 },
    );
  }

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    throw new ApiError(data?.message || `Có lỗi xảy ra (HTTP ${res.status})`, {
      status: res.status,
      code: data?.error,
      fieldErrors: data?.fieldErrors,
    });
  }
  return data;
}

export const http = {
  get: (path, params, options) => request(path, { ...options, params }),
  post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
  delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
};
