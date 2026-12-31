import apiClient from './client';

export const authApi = {
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data),
  register: (payload) => apiClient.post('/auth/register', payload).then((r) => r.data),
};

export const userApi = {
  listUsers: (params) => apiClient.get('/users', { params }).then((r) => r.data),
  getProfile: () => apiClient.get('/users/profile').then((r) => r.data),
  updateProfile: (payload) => apiClient.put('/users/profile', payload).then((r) => r.data),
  updateUserStatus: (id, payload) => apiClient.put(`/users/${id}`, payload).then((r) => r.data),
};

export const inspectionApi = {
  create: (payload) => apiClient.post('/inspections', payload).then((r) => r.data),
  list: (params) => apiClient.get('/inspections', { params }).then((r) => r.data),
  getById: (id) => apiClient.get(`/inspections/${id}`).then((r) => r.data),
  update: (id, payload) => apiClient.put(`/inspections/${id}`, payload).then((r) => r.data),
  uploadImages: (id, formData, onUploadProgress) =>
    apiClient
      .post(`/inspections/${id}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress,
      })
      .then((r) => r.data),
  getDeclarations: (id) => apiClient.get(`/inspections/${id}/declarations`).then((r) => r.data),
  updateDeclarations: (id, payload) =>
    apiClient.put(`/inspections/${id}/declarations`, payload).then((r) => r.data),
  addRemark: (id, payload) => apiClient.post(`/inspections/${id}/remarks`, payload).then((r) => r.data),
};

export const ocrApi = {
  extract: (payload) => apiClient.post('/ocr/extract', payload).then((r) => r.data),
};

export const complianceApi = {
  validate: (inspectionId) => apiClient.post(`/compliance/validate/${inspectionId}`).then((r) => r.data),
  getResults: (inspectionId) => apiClient.get(`/compliance/results/${inspectionId}`).then((r) => r.data),
};

export const rulesApi = {
  list: (params) => apiClient.get('/rules', { params }).then((r) => r.data),
  create: (payload) => apiClient.post('/rules', payload).then((r) => r.data),
  update: (id, payload) => apiClient.put(`/rules/${id}`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/rules/${id}`).then((r) => r.data),
  listCategories: () => apiClient.get('/categories').then((r) => r.data),
  createCategory: (payload) => apiClient.post('/categories', payload).then((r) => r.data),
};

export const reportsApi = {
  generate: (inspectionId) => apiClient.post(`/reports/${inspectionId}`).then((r) => r.data),
  downloadBlob: (inspectionId) =>
    apiClient.get(`/reports/${inspectionId}/download`, { responseType: 'blob' }).then((r) => r.data),
};

export const dashboardApi = {
  getStatistics: (params) => apiClient.get('/dashboard/statistics', { params }).then((r) => r.data),
};

export const consumerApi = {
  scanProduct: (formData, onUploadProgress) =>
    apiClient
      .post('/consumer/scan', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress,
      })
      .then((r) => r.data),
  getHistory: () => apiClient.get('/consumer/history').then((r) => r.data),
};
