const API_BASE = 'http://localhost:3456/api';

async function request(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: '请求失败' }));
    throw new Error(err.error || '请求失败');
  }
  return res.json();
}

export const api = {
  // Journals
  listJournals: () => request('/journals'),
  getJournal: (name) => request(`/journals/${encodeURIComponent(name)}`),
  createJournal: (data) =>
    request('/journals', { method: 'POST', body: JSON.stringify(data) }),
  updateJournal: (name, content) =>
    request(`/journals/${encodeURIComponent(name)}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    }),
  deleteJournal: (name) =>
    request(`/journals/${encodeURIComponent(name)}`, { method: 'DELETE' }),

  // Notes
  listNotes: () => request('/notes'),
  getNote: (name) => request(`/notes/${encodeURIComponent(name)}`),
  createNote: (data) =>
    request('/notes', { method: 'POST', body: JSON.stringify(data) }),
  updateNote: (name, content) =>
    request(`/notes/${encodeURIComponent(name)}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    }),
  deleteNote: (name) =>
    request(`/notes/${encodeURIComponent(name)}`, { method: 'DELETE' }),

  // Templates
  listTemplates: () => request('/templates'),
  getTemplate: (id) => request(`/templates/${encodeURIComponent(id)}`),
  createTemplate: (data) =>
    request('/templates', { method: 'POST', body: JSON.stringify(data) }),
  updateTemplate: (id, content) =>
    request(`/templates/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    }),
  deleteTemplate: (id) =>
    request(`/templates/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Upload
  uploadImage: (base64Data, filename) =>
    request('/upload', {
      method: 'POST',
      body: JSON.stringify({ data: base64Data, filename }),
    }),
};
