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

async function request(path, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(parseErrorMessage(data, `Request failed (${res.status})`));
    err.status = res.status;
    throw err;
  }
  return data;
}

// Privacy Policy APIs
export function getPrivacyPolicy(token) {
  return request('/api/v1/admin/content/privacy-policy', { token });
}

export function createPrivacyPolicyTranslation(token, { language, title, content }) {
  return request('/api/v1/admin/content/privacy-policy/translations', {
    method: 'POST',
    token,
    body: { language, title, content },
  });
}

export function updatePrivacyPolicyTranslation(token, language, { title, content }) {
  return request(`/api/v1/admin/content/privacy-policy/translations/${encodeURIComponent(language)}`, {
    method: 'PUT',
    token,
    body: { title, content },
  });
}

export function deletePrivacyPolicyTranslation(token, language) {
  return request(`/api/v1/admin/content/privacy-policy/translations/${encodeURIComponent(language)}`, {
    method: 'DELETE',
    token,
  });
}

// FAQs APIs
export function listFaqs(token) {
  return request('/api/v1/admin/content/faqs', { token });
}

export function createFaq(token, { language, question, answer, display_order = 0, is_active = true }) {
  return request('/api/v1/admin/content/faqs', {
    method: 'POST',
    token,
    body: { language, question, answer, display_order, is_active },
  });
}

export function getFaq(token, faqId) {
  return request(`/api/v1/admin/content/faqs/${encodeURIComponent(faqId)}`, { token });
}

export function updateFaq(token, faqId, { display_order, is_active }) {
  return request(`/api/v1/admin/content/faqs/${encodeURIComponent(faqId)}`, {
    method: 'PUT',
    token,
    body: { display_order, is_active },
  });
}

export function deleteFaq(token, faqId) {
  return request(`/api/v1/admin/content/faqs/${encodeURIComponent(faqId)}`, {
    method: 'DELETE',
    token,
  });
}

export function createFaqTranslation(token, faqId, { language, question, answer }) {
  return request(`/api/v1/admin/content/faqs/${encodeURIComponent(faqId)}/translations`, {
    method: 'POST',
    token,
    body: { language, question, answer },
  });
}

export function updateFaqTranslation(token, faqId, language, { question, answer }) {
  return request(
    `/api/v1/admin/content/faqs/${encodeURIComponent(faqId)}/translations/${encodeURIComponent(language)}`,
    {
      method: 'PUT',
      token,
      body: { question, answer },
    }
  );
}

export function deleteFaqTranslation(token, faqId, language) {
  return request(
    `/api/v1/admin/content/faqs/${encodeURIComponent(faqId)}/translations/${encodeURIComponent(language)}`,
    {
      method: 'DELETE',
      token,
    }
  );
}

