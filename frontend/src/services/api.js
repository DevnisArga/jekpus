import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { getAuthToken, saveAuthToken, removeAuthToken } from './authStorage';

// Automatically detect host IP from Expo's Metro bundler connection
// Priority: autoHost dari Expo Metro > EXPO_PUBLIC_API_URL di .env > fallback hardcoded
const getHostIp = () => {
  // Expo Go / Dev Client menyediakan hostUri (e.g. 10.198.186.164:8081)
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost ||
    Constants.manifest?.debuggerHost;
  if (hostUri) {
    return hostUri.split(':')[0];
  }
  return null;
};

const autoHost = getHostIp();

// Ambil IP fallback dari .env (strip trailing /api jika ada)
const envUrl = process.env.EXPO_PUBLIC_API_URL || '';
const envHost = envUrl
  ? envUrl.replace(/^https?:\/\//, '').split(':')[0]
  : '192.168.137.150';

let BASE_URL = 'http://localhost:5050/api';

if (Platform.OS === 'web') {
  // Di web browser, gunakan localhost (backend harus berjalan di mesin yang sama)
  BASE_URL = 'http://localhost:5050/api';
} else {
  // Di HP fisik / emulator: selalu pakai IP yang di-detect dari Expo Metro (paling akurat)
  // Fallback ke IP dari .env jika Expo tidak menyediakan hostUri
  const targetHost = autoHost || envHost || '192.168.137.150';
  BASE_URL = `http://${targetHost}:5050/api`;
}

console.log('📡 PusJek API Base URL:', BASE_URL);

export const setCustomBaseUrl = (url) => {
  BASE_URL = url;
};

export const getBaseUrl = () => BASE_URL;

// Cache token in memory for fast access
let currentAuthToken = null;

export const setAuthToken = (token) => {
  currentAuthToken = token;
};

export const getStoredToken = () => currentAuthToken;

async function request(endpoint, options = {}) {
  try {
    // Pastikan token terisi dari memory atau SecureStore
    if (!currentAuthToken) {
      currentAuthToken = await getAuthToken();
    }

    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Tambahkan header Authorization jika token tersedia
    if (currentAuthToken) {
      headers['Authorization'] = `Bearer ${currentAuthToken}`;
    }

    const res = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const error = new Error(data.message || 'Terjadi kesalahan sistem');
      error.status = res.status;
      error.code = data.code;
      throw error;
    }

    return data;
  } catch (err) {
    console.error(`API Error on ${endpoint}:`, err.message || err);
    throw err;
  }
}

export const api = {
  // Auth & Users (Persistent Login)
  register: (data) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  login: (email, password) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  }),

  // Verifikasi token & ambil data profil login terkini
  getMe: () => request('/auth/me'),

  // Logout ke backend
  logout: () => request('/auth/logout', { method: 'POST' }),

  // Daftar akun (admin)
  getAccounts: () => request('/auth/accounts'),

  getUserProfile: (id) => request(`/auth/me/${id}`),
  switchRole: (userId, targetRole) => request('/auth/switch-role', { method: 'POST', body: JSON.stringify({ userId, targetRole }) }),

  // Zones & Points
  getZones: () => request('/zones'),
  getPoints: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/points${query ? '?' + query : ''}`);
  },
  addPoint: (data) => request('/points', { method: 'POST', body: JSON.stringify(data) }),

  // Drivers
  getDrivers: (layanan = '') => request(`/drivers${layanan ? '?layanan=' + layanan : ''}`),
  getDriverDetail: (id) => request(`/drivers/${id}`),
  getDriverApplications: () => request('/drivers/admin/applications'),
  registerDriver: (data) => request('/drivers/register', { method: 'POST', body: JSON.stringify(data) }),
  toggleDriverServices: (id, data) => request(`/drivers/${id}/toggle`, { method: 'PATCH', body: JSON.stringify(data) }),
  getDriverIncoming: (id) => request(`/drivers/${id}/incoming`),
  getDriverCatalog: (id) => request(`/drivers/${id}/catalog`),
  addCatalogItem: (id, data) => request(`/drivers/${id}/catalog`, { method: 'POST', body: JSON.stringify(data) }),
  verifyDriver: (id, data) => request(`/drivers/${id}/verify`, { method: 'POST', body: JSON.stringify(data) }),

  // Orders
  estimatePrice: (data) => request('/orders/estimate', { method: 'POST', body: JSON.stringify(data) }),
  createOrder: (data) => request('/orders', { method: 'POST', body: JSON.stringify(data) }),
  getOrders: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/orders${query ? '?' + query : ''}`);
  },
  getOrderDetail: (id) => request(`/orders/${id}`),
  respondOrder: (id, data) => request(`/orders/${id}/respond`, { method: 'POST', body: JSON.stringify(data) }),
  cancelOrder: (id, data) => request(`/orders/${id}/cancel`, { method: 'POST', body: JSON.stringify(data) }),
  progressOrder: (id, data) => request(`/orders/${id}/progress`, { method: 'POST', body: JSON.stringify(data) }),
  confirmReceipt: (id, data) => request(`/orders/${id}/confirm-receipt`, { method: 'POST', body: JSON.stringify(data) }),
  rateDriver: (id, data) => request(`/orders/${id}/rate`, { method: 'POST', body: JSON.stringify(data) }),

  // Wallet
  getWalletHistory: (userId) => request(`/wallet/history/${userId}`),
  topUpWallet: (userId, amount) => request('/wallet/topup', { method: 'POST', body: JSON.stringify({ userId, amount }) }),

  // Disputes
  createDispute: (data) => request('/disputes', { method: 'POST', body: JSON.stringify(data) }),
  getDisputes: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/disputes${query ? '?' + query : ''}`);
  },
  resolveDispute: (id, data) => request(`/disputes/${id}/resolve`, { method: 'POST', body: JSON.stringify(data) }),

  // Withdrawals
  requestWithdrawal: (data) => request('/withdrawals', { method: 'POST', body: JSON.stringify(data) }),
  getWithdrawals: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/withdrawals${query ? '?' + query : ''}`);
  },
  processWithdrawal: (id, data) => request(`/withdrawals/${id}/process`, { method: 'POST', body: JSON.stringify(data) }),

  // Reports
  getDriverRankingReport: () => request('/reports/driver-ranking'),
  getHourlyTrendReport: () => request('/reports/hourly-trend'),
  getPopularJastipReport: () => request('/reports/popular-jastip'),
  getZoneRecapReport: () => request('/reports/zone-recap'),
  getRevenueByServiceReport: (driverId = '') => request(`/reports/revenue-by-service${driverId ? '?driverId=' + driverId : ''}`),
  getCancellationAnalyticsReport: () => request('/reports/cancellation-analytics'),

  // Audit Logs
  getAuditLogs: (orderId = '') => request(`/audit-logs${orderId ? '?orderId=' + orderId : ''}`),

  // AI Assistant Chat
  chatAI: (data) => request('/ai/chat', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
};
