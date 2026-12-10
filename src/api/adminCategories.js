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

async function handleResponse(res) {
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(parseErrorMessage(data, `Request failed (${res.status})`));
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function listAdminCategories(token, { page = 1, limit = 20, language, is_active, search } = {}) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (language) params.set('language', language);
  if (is_active !== undefined && is_active !== '') params.set('is_active', String(is_active));
  if (search) params.set('search', search);

  const res = await fetch(`${API_BASE_URL}/api/v1/admin/categories?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(res);
}

export async function getAdminCategory(token, categoryId) {
  const res = await fetch(`${API_BASE_URL}/api/v1/admin/categories/${encodeURIComponent(categoryId)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(res);
}

export async function createCategory(token, formData) {
  const res = await fetch(`${API_BASE_URL}/api/v1/admin/categories`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return handleResponse(res);
}

export async function updateCategory(token, categoryId, { IndianPrice, otherPrice, is_active, sort_order }) {
  const body = new URLSearchParams();
  if (IndianPrice !== undefined && IndianPrice !== '') body.set('IndianPrice', String(IndianPrice));
  if (otherPrice !== undefined && otherPrice !== '') body.set('otherPrice', String(otherPrice));
  if (is_active !== undefined) body.set('is_active', String(is_active));
  if (sort_order !== undefined && sort_order !== '') body.set('sort_order', String(sort_order));

  const res = await fetch(`${API_BASE_URL}/api/v1/admin/categories/${encodeURIComponent(categoryId)}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  });
  return handleResponse(res);
}

export async function deactivateCategory(token, categoryId) {
  const res = await fetch(`${API_BASE_URL}/api/v1/admin/categories/${encodeURIComponent(categoryId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(res);
}

export async function listCategoryTranslations(token, categoryId) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/categories/${encodeURIComponent(categoryId)}/translations`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return handleResponse(res);
}

export async function getCategoryTranslation(token, categoryId, language) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/categories/${encodeURIComponent(categoryId)}/translations/${encodeURIComponent(language)}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return handleResponse(res);
}

export async function addCategoryTranslation(token, categoryId, formData) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/categories/${encodeURIComponent(categoryId)}/translations`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    }
  );
  return handleResponse(res);
}

export async function updateCategoryTranslation(token, categoryId, language, formData) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/categories/${encodeURIComponent(categoryId)}/translations/${encodeURIComponent(language)}`,
    {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    }
  );
  return handleResponse(res);
}

export async function deleteCategoryTranslation(token, categoryId, language) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/categories/${encodeURIComponent(categoryId)}/translations/${encodeURIComponent(language)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return handleResponse(res);
}

