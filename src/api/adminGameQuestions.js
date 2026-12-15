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

export async function listGameQuestions(token, subcategoryId) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/subcategories/${encodeURIComponent(subcategoryId)}/game-questions`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return handleResponse(res);
}

export async function createGameQuestion(token, subcategoryId, payload) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/subcategories/${encodeURIComponent(subcategoryId)}/game-questions`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }
  );
  return handleResponse(res);
}

export async function getGameQuestion(token, questionId) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/game-questions/${encodeURIComponent(questionId)}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return handleResponse(res);
}

export async function updateGameQuestion(token, questionId, payload) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/game-questions/${encodeURIComponent(questionId)}`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }
  );
  return handleResponse(res);
}

export async function deactivateGameQuestion(token, questionId) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/game-questions/${encodeURIComponent(questionId)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return handleResponse(res);
}

export async function replaceGameQuestionMedia(token, questionId, imageFile) {
  const fd = new FormData();
  fd.append('image', imageFile);

  const res = await fetch(
    `${API_BASE_URL}/api/v1/admin/game-questions/${encodeURIComponent(questionId)}/media`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    }
  );
  return handleResponse(res);
}

