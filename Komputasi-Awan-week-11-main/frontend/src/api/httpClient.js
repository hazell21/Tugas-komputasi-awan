const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function getToken() {
  return localStorage.getItem('labloan_token');
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('labloan_token', token);
  } else {
    localStorage.removeItem('labloan_token');
  }
}

export async function httpRequest(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `HTTP Error ${response.status}`);
  }
  return data;
}

export const api = {
  health: () => httpRequest('/health'),
  login: (body) => httpRequest('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => httpRequest('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  me: () => httpRequest('/auth/me'),
  getDashboard: () => httpRequest('/dashboard'),
  getTools: (q = '', category = '') =>
    httpRequest(`/tools?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}`),
  createTool: (body) => httpRequest('/tools', { method: 'POST', body: JSON.stringify(body) }),
  updateTool: (id, body) => httpRequest(`/tools/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteTool: (id) => httpRequest(`/tools/${id}`, { method: 'DELETE' }),
  getBorrowers: (q = '') => httpRequest(`/borrowers?q=${encodeURIComponent(q)}`),
  createBorrower: (body) => httpRequest('/borrowers', { method: 'POST', body: JSON.stringify(body) }),
  updateBorrower: (id, body) => httpRequest(`/borrowers/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteBorrower: (id) => httpRequest(`/borrowers/${id}`, { method: 'DELETE' }),
  getLoans: (q = '', status = '') =>
    httpRequest(`/loans?q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}`),
  createLoan: (body) => httpRequest('/loans', { method: 'POST', body: JSON.stringify(body) }),
  returnLoan: (id) => httpRequest(`/loans/${id}/return`, { method: 'PATCH' })
};
