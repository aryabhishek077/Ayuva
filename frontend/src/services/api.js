import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ayuva_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response interceptor for session expiry handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If unauthorized on protected route, clean stale token
      const isAuthRoute = error.config.url.includes('/auth/login') || error.config.url.includes('/auth/register');
      if (!isAuthRoute) {
        localStorage.removeItem('ayuva_token');
        localStorage.removeItem('ayuva_user');
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
};

export const patientAPI = {
  getDashboard: () => api.get('/patients/dashboard'),
  getMedicines: () => api.get('/patient-medicines'),
  addMedicine: (data) => api.post('/patient-medicines', data),
  updateMedicine: (id, data) => api.put(`/patient-medicines/${id}`, data),
  deleteMedicine: (id) => api.delete(`/patient-medicines/${id}`),
  logIntake: (patient_medicine_id, scheduled_time, status) =>
    api.post('/medicine-logs', { patient_medicine_id, scheduled_time, status }),
  getLogs: () => api.get('/medicine-logs'),
  getAllCatalogMedicines: () => api.get('/medicines'),
};

export const prescriptionAPI = {
  getPrescriptions: () => api.get('/prescriptions'),
  getPrescription: (id) => api.get(`/prescriptions/${id}`),
  createPrescription: (data) => api.post('/prescriptions', data),
  getPharmacyMatches: (id, lat, lon) => {
    let url = `/prescriptions/${id}/pharmacy-matches`;
    if (lat !== undefined && lon !== undefined) {
      url += `?patient_lat=${lat}&patient_lon=${lon}`;
    }
    return api.get(url);
  },
};

export const pharmacyAPI = {
  getNearby: (lat, lon, radius = 2.0) =>
    api.get(`/pharmacies/nearby?latitude=${lat}&longitude=${lon}&radius=${radius}`),
  getPharmacy: (id) => api.get(`/pharmacies/${id}`),
  geocode: (query) => api.get(`/pharmacies/geocode?query=${encodeURIComponent(query)}`),
  reverseGeocode: (lat, lon) => api.get(`/pharmacies/reverse-geocode?latitude=${lat}&longitude=${lon}`),
};

export const inventoryAPI = {
  search: (params) => {
    const searchParams = new URLSearchParams();
    if (params.query) searchParams.append('query', params.query);
    if (params.strength) searchParams.append('strength', params.strength);
    if (params.form) searchParams.append('form', params.form);
    if (params.user_lat !== undefined && params.user_lat !== null) {
      searchParams.append('user_lat', params.user_lat);
    }
    if (params.user_lon !== undefined && params.user_lon !== null) {
      searchParams.append('user_lon', params.user_lon);
    }
    searchParams.append('radius', params.radius || 2.0);
    return api.get(`/inventory/search?${searchParams.toString()}`);
  },
  getPharmacyInventory: (pharmacyId) => api.get(`/inventory/pharmacy/${pharmacyId}`),
  addItem: (data) => api.post('/inventory', data),
  updateItem: (id, data) => api.put(`/inventory/${id}`, data),
  recordSale: (data) => api.post('/inventory/record-sale', data),
};

export const requestAPI = {
  createRequest: (data) => api.post('/availability-requests', data),
  getRequests: (statusFilter) => {
    const url = statusFilter ? `/availability-requests?status_filter=${statusFilter}` : '/availability-requests';
    return api.get(url);
  },
  confirmRequest: (id) => api.put(`/availability-requests/${id}/confirm`),
  declineRequest: (id) => api.put(`/availability-requests/${id}/decline`),
  createReservation: (requestId) => api.post(`/reservations?request_id=${requestId}`),
  getReservation: (id) => api.get(`/reservations/${id}`),
};

export const analyticsAPI = {
  getDemandPrediction: (pharmacyId, medicineId, days = 30) =>
    api.get(`/analytics/demand/${pharmacyId}/${medicineId}?days=${days}`),
  getStockCoverage: (pharmacyId, medicineId) =>
    api.get(`/analytics/stock-coverage/${pharmacyId}/${medicineId}`),
  getReorderPoint: (pharmacyId, medicineId, leadTime = 3, safetyStock = 20) =>
    api.get(`/analytics/reorder-point/${pharmacyId}/${medicineId}?lead_time=${leadTime}&safety_stock=${safetyStock}`),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: () => api.get('/admin/users'),
  getPharmacies: () => api.get('/admin/pharmacies'),
  toggleVerify: (id) => api.put(`/admin/pharmacies/${id}/verify`),
};

export default api;
