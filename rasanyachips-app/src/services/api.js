const API_BASE = '/rasanyachips/api';

let csrfTokenCache = '';

export function setCsrfToken(token) {
  if (typeof token === 'string' && token) {
    csrfTokenCache = token;
  }
}

export function getCsrfToken() {
  return csrfTokenCache;
}

async function ensureCsrfToken() {
  if (csrfTokenCache) {
    return csrfTokenCache;
  }
  const res = await fetch(`${API_BASE}/auth/csrf`, {
    method: 'GET',
    credentials: 'include',
  });
  const payload = await res.json().catch(() => null);
  if (payload?.data?.csrfToken) {
    csrfTokenCache = payload.data.csrfToken;
  }
  return csrfTokenCache;
}

export async function apiRequest(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = { ...(options.headers || {}) };

  if (!isFormData && options.body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const token = await ensureCsrfToken();
    if (token) {
      headers['X-CSRF-Token'] = token;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'include',
    headers,
    body:
      options.body === undefined
        ? undefined
        : isFormData
          ? options.body
          : JSON.stringify(options.body),
  });

  const payload = await response.json().catch(() => null);

  if (payload?.data?.csrfToken) {
    csrfTokenCache = payload.data.csrfToken;
  }

  if (!response.ok || !payload?.success) {
    const error = new Error(payload?.message || `Permintaan gagal (${response.status})`);
    error.status = response.status;
    error.errors = payload?.errors || {};
    throw error;
  }

  return payload;
}

export const api = {
  get: (path) => apiRequest(path, { method: 'GET' }),
  post: (path, body) => apiRequest(path, { method: 'POST', body }),
  put: (path, body) => apiRequest(path, { method: 'PUT', body }),
  patch: (path, body) => apiRequest(path, { method: 'PATCH', body }),
  delete: (path) => apiRequest(path, { method: 'DELETE' }),
  upload: (path, formData) => apiRequest(path, { method: 'POST', body: formData }),
};
