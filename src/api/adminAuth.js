const API_BASE_URL = 'https://api.kidi.life';
const TOKEN_KEY = 'kidi_admin_token';

function parseErrorMessage(data, fallback) {
  if (!data) return fallback;
  if (typeof data.detail === 'string') return data.detail;
  if (Array.isArray(data.detail) && data.detail.length > 0) {
    return data.detail.map((d) => d.msg || JSON.stringify(d)).join(', ');
  }
  if (typeof data.message === 'string') return data.message;
  return fallback;
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || null;
}

export function saveStoredToken(token, rememberMe) {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  if (!token) return;
  if (rememberMe) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.setItem(TOKEN_KEY, token);
  }
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

export async function loginAdmin({ email, password }) {
  const res = await fetch(`${API_BASE_URL}/api/v1/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(parseErrorMessage(data, 'Invalid email or password.'));
  }
  return data;
}

export async function getAdminProfile(token) {
  const res = await fetch(`${API_BASE_URL}/api/v1/admin/auth/profile`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(parseErrorMessage(data, 'Failed to load admin profile.'));
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function updateAdminProfile(token, { first_name, last_name, email }) {
  const res = await fetch(`${API_BASE_URL}/api/v1/admin/auth/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ first_name, last_name, email }),
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(parseErrorMessage(data, 'Failed to update admin profile.'));
    err.status = res.status;
    throw err;
  }
  return data;
}

