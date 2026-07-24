import axios from 'axios';

const API_BASE = '/api';

export const api = {
  // Products
  getProducts: (params = {}) => axios.get(`${API_BASE}/products`, { params }),
  getProductById: (id) => axios.get(`${API_BASE}/products/${id}`),
  createProduct: (data) => axios.post(`${API_BASE}/products`, data),
  updateProduct: (id, data) => axios.put(`${API_BASE}/products/${id}`, data),
  deleteProduct: (id) => axios.delete(`${API_BASE}/products/${id}`),
  getWhatsAppLink: (id) => axios.get(`${API_BASE}/products/${id}/whatsapp-link`),

  // Categories
  getCategories: () => axios.get(`${API_BASE}/categories`),
  createCategory: (data) => axios.post(`${API_BASE}/categories`, data),
  deleteCategory: (id) => axios.delete(`${API_BASE}/categories/${id}`),

  // Feedbacks
  getFeedbacks: () => axios.get(`${API_BASE}/feedbacks`),
  createFeedback: (data) => axios.post(`${API_BASE}/feedbacks`, data),

  // Settings
  getSettings: () => axios.get(`${API_BASE}/settings`),
  updateSettings: (data) => axios.put(`${API_BASE}/settings`, data),

  // Uploads
  uploadFile: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return axios.post(`${API_BASE}/uploads`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  uploadCameraPhoto: (base64Image) => axios.post(`${API_BASE}/uploads/camera`, { image_data: base64Image })
};
