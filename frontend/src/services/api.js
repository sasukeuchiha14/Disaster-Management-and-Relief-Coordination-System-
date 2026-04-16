import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const apiService = {
  // Health check
  healthCheck: () => api.get('/health'),

  // Dashboard stats
  getDashboardStats: () => api.get('/dashboard/stats'),

  // Agencies
  getAgencies: () => api.get('/agencies'),
  createAgency: (data) => api.post('/agencies', data),

  // Users
  getUsers: () => api.get('/users'),
  createUser: (data) => api.post('/users', data),
  updateUser: (id, data) => api.put(`/users/${id}`, data),
  deleteUser: (id) => api.delete(`/users/${id}`),

  // Locations
  getLocations: () => api.get('/locations'),
  createLocation: (data) => api.post('/locations', data),
  updateLocation: (id, data) => api.put(`/locations/${id}`, data),
  deleteLocation: (id) => api.delete(`/locations/${id}`),

  // Disaster Events
  getEvents: () => api.get('/events'),
  createEvent: (data) => api.post('/events', data),
  updateEvent: (id, data) => api.put(`/events/${id}`, data),

  // Resources
  getResources: () => api.get('/resources'),
  createResource: (data) => api.post('/resources', data),
  updateResource: (id, data) => api.put(`/resources/${id}`, data),
  deleteResource: (id) => api.delete(`/resources/${id}`),

  // Resource Requests
  getResourceRequests: () => api.get('/resource-requests'),
  createResourceRequest: (data) => api.post('/resource-requests', data),
  updateResourceRequest: (id, data) => api.put(`/resource-requests/${id}`, data),

  // Donations
  getDonations: () => api.get('/donations'),
  createDonation: (data) => api.post('/donations', data),
  updateDonation: (id, data) => api.put(`/donations/${id}`, data),

  // People
  getPeople: () => api.get('/people'),
  createPerson: (data) => api.post('/people', data),
  updatePerson: (id, data) => api.put(`/people/${id}`, data),
  deletePerson: (id) => api.delete(`/people/${id}`),

  // Activity Logs
  getActivityLogs: () => api.get('/activity-logs'),
  createActivityLog: (data) => api.post('/activity-logs', data),
  updateActivityLog: (id, data) => api.put(`/activity-logs/${id}`, data),
  deleteActivityLog: (id) => api.delete(`/activity-logs/${id}`),

  // Legacy API endpoint
  legacyAction: (action) => api.post('/', { action }),
};

export default api;