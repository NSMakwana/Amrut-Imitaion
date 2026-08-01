import axios from 'axios';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '') + '/api';

export const api = {
  // Auth
  register: (data) => axios.post(`${API_BASE}/auth/register`, data),
  login: (data) => axios.post(`${API_BASE}/auth/login`, data),

  // Wishlist
  getWishlist: (userId) => axios.get(`${API_BASE}/wishlist`, { params: { user_id: userId } }),
  addToWishlist: (userId, productId) => axios.post(`${API_BASE}/wishlist`, { user_id: userId, product_id: productId }),
  removeFromWishlist: (userId, productId) => axios.delete(`${API_BASE}/wishlist/${productId}`, { params: { user_id: userId } }),

  // Admin Analytics
  getAdminUsers: () => axios.get(`${API_BASE}/admin/users`),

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
  deleteFeedback: (id) => axios.delete(`${API_BASE}/feedbacks/${id}`),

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
