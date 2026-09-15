import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

export const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  register: (nama, email, password) => apiClient.post('/auth/register', { nama, email, password }),
  login: (email, password) => apiClient.post('/auth/login', { email, password })
};

export const destinasiService = {
  list: (page = 1) => apiClient.get('/destinasi', { params: { page } }),
  detail: (id) => apiClient.get(`/destinasi/detail/${id}`),
  search: (q) => apiClient.get('/destinasi/search', { params: { q } }),
  filter: (params) => apiClient.get('/destinasi/filter', { params })
};

export const preferensiService = {
  get: () => apiClient.get('/preferensi'),
  save: (data) => apiClient.post('/preferensi', data)
};

export const rekomendasiService = {
  generate: () => apiClient.post('/rekomendasi', {}),
  history: () => apiClient.get('/rekomendasi/history')
};

export const ulasanService = {
  create: (destinasi_id, rating, isi_ulasan) => apiClient.post('/ulasan', { destinasi_id, rating, isi_ulasan }),
  list: (destinasi_id) => apiClient.get(`/ulasan/${destinasi_id}`),
  delete: (id) => apiClient.delete(`/ulasan/${id}`)
};
