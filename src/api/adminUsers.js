const API_BASE_URL = 'https://api.kidi.life';

function parseErrorMessage(data, fallback) {
  if (!data) return fallback;
  if (typeof data.detail === 'string') return data.detail;
  if (Array.isArray(data.detail) && data.detail.length > 0) {
    return data.detail.map((d) => d.msg || JSON.stringify(d)).join(', ');
  }
  if (typeof data.message === 'string') return data.message;
  return fallback;
}

export async function listAdminUsers(
  token,
  { role, search, is_active, page = 1, limit = 10 } = {}
) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (role) params.set('role', role);
  if (search) params.set('search', search);
  if (is_active !== undefined && is_active !== '') params.set('is_active', String(is_active));

  const res = await fetch(`${API_BASE_URL}/api/v1/admin/users?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(parseErrorMessage(data, `Failed to load users (${res.status})`));
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function getUserChildren(
  token,
  userId,
  { page = 1, limit = 10, include_levels = false, language } = {}
) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  params.set('include_levels', String(include_levels));
  if (language) params.set('language', language);

  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/users/${encodeURIComponent(userId)}/children?${params.toString()}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(parseErrorMessage(data, `Failed to load children (${res.status})`));
    err.status = res.status;
    throw err;
  }
  return data;
}

