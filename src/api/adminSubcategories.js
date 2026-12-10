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

export async function listSubcategoriesByCategory(
  token,
  categoryId,
  { page = 1, limit = 20, language, is_active } = {}
) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (language) params.set('language', language);
  if (is_active !== undefined && is_active !== '') params.set('is_active', String(is_active));

  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/categories/${encodeURIComponent(categoryId)}/subcategories?${params.toString()}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return handleResponse(res);
}

export async function createSubcategory(token, categoryId, formData) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/categories/${encodeURIComponent(categoryId)}/subcategories`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    }
  );
  return handleResponse(res);
}

export async function getSubcategory(token, subcategoryId) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/subcategories/${encodeURIComponent(subcategoryId)}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return handleResponse(res);
}

export async function updateSubcategoryState(token, subcategoryId, { is_active, sort_order }) {
  const body = new URLSearchParams();
  if (is_active !== undefined) body.set('is_active', String(is_active));
  if (sort_order !== undefined && sort_order !== '') body.set('sort_order', String(sort_order));

  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/subcategories/${encodeURIComponent(subcategoryId)}`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    }
  );
  return handleResponse(res);
}

export async function deactivateSubcategory(token, subcategoryId) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/subcategories/${encodeURIComponent(subcategoryId)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return handleResponse(res);
}

export async function listSubcategoryTranslations(token, subcategoryId) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/subcategories/${encodeURIComponent(subcategoryId)}/translations`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return handleResponse(res);
}

export async function getSubcategoryTranslation(token, subcategoryId, language) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/subcategories/${encodeURIComponent(subcategoryId)}/translations/${encodeURIComponent(language)}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return handleResponse(res);
}

export async function addSubcategoryTranslation(token, subcategoryId, formData) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/subcategories/${encodeURIComponent(subcategoryId)}/translations`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    }
  );
  return handleResponse(res);
}

export async function updateSubcategoryTranslation(token, subcategoryId, language, formData) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/subcategories/${encodeURIComponent(subcategoryId)}/translations/${encodeURIComponent(language)}`,
    {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    }
  );
  return handleResponse(res);
}

export async function deleteSubcategoryTranslation(token, subcategoryId, language) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/subcategories/${encodeURIComponent(subcategoryId)}/translations/${encodeURIComponent(language)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return handleResponse(res);
}

export async function listSubcategoryContents(token, subcategoryId) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/subcategories/${encodeURIComponent(subcategoryId)}/contents`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return handleResponse(res);
}

export async function createSubcategoryContent(token, subcategoryId, formData) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/subcategories/${encodeURIComponent(subcategoryId)}/contents`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    }
  );
  return handleResponse(res);
}

export async function getSubcategoryContent(token, subcategoryId, contentId) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/subcategories/${encodeURIComponent(subcategoryId)}/contents/${encodeURIComponent(contentId)}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return handleResponse(res);
}

export async function updateSubcategoryContent(token, subcategoryId, contentId, formData) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/subcategories/${encodeURIComponent(subcategoryId)}/contents/${encodeURIComponent(contentId)}`,
    {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    }
  );
  return handleResponse(res);
}

export async function deleteSubcategoryContent(token, subcategoryId, contentId) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/subcategories/${encodeURIComponent(subcategoryId)}/contents/${encodeURIComponent(contentId)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return handleResponse(res);
}

