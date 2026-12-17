// API client — talks to the Express backend (same origin in dev via Vite
// proxy, or VITE_API_URL when the frontend is deployed separately).
const BASE = import.meta.env.VITE_API_URL || '';

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || data.message || 'Request failed.');
    err.data = data;
    err.status = res.status;
    throw err;
  }
  return data;
}

export const getPublic = () => req('/api/public');
export const submitEnquiry = (payload) => req('/api/enquiries', { method: 'POST', body: JSON.stringify(payload) });

export const login = (email, password) => req('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
export const logout = () => req('/api/auth/logout', { method: 'POST' });
export const me = () => req('/api/auth/me');

export const getOverview = () => req('/api/admin/overview');
export const getSlides = () => req('/api/admin/slides');
export const createSlide = (s) => req('/api/admin/slides', { method: 'POST', body: JSON.stringify(s) });
export const updateSlide = (id, s) => req(`/api/admin/slides/${id}`, { method: 'PUT', body: JSON.stringify(s) });
export const deleteSlide = (id) => req(`/api/admin/slides/${id}`, { method: 'DELETE' });

export const getProjects = () => req('/api/admin/projects');
export const createProject = (p) => req('/api/admin/projects', { method: 'POST', body: JSON.stringify(p) });
export const updateProject = (id, p) => req(`/api/admin/projects/${id}`, { method: 'PUT', body: JSON.stringify(p) });
export const deleteProject = (id) => req(`/api/admin/projects/${id}`, { method: 'DELETE' });

export const getServices = () => req('/api/admin/services');
export const createService = (s) => req('/api/admin/services', { method: 'POST', body: JSON.stringify(s) });
export const updateService = (id, s) => req(`/api/admin/services/${id}`, { method: 'PUT', body: JSON.stringify(s) });
export const deleteService = (id) => req(`/api/admin/services/${id}`, { method: 'DELETE' });

export const reorder = (table, ids) => req('/api/admin/reorder', { method: 'POST', body: JSON.stringify({ table, ids }) });

export const getEnquiries = () => req('/api/admin/enquiries');
export const markEnquiryRead = (id) => req(`/api/admin/enquiries/${id}/read`, { method: 'PATCH' });
export const deleteEnquiry = (id) => req(`/api/admin/enquiries/${id}`, { method: 'DELETE' });

export const getSettings = () => req('/api/admin/settings');
export const updateSettings = (s) => req('/api/admin/settings', { method: 'PUT', body: JSON.stringify(s) });

export async function uploadImage(file) {
  const form = new FormData();
  form.append('image', file);
  const res = await fetch(`${BASE}/api/uploads`, { method: 'POST', credentials: 'include', body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Upload failed.');
  return data.url;
}
