import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 120000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true
      const refresh = localStorage.getItem('refresh_token')
      if (refresh) {
        try {
          const { data } = await axios.post('/api/auth/refresh', { refresh_token: refresh })
          localStorage.setItem('access_token', data.access_token)
          localStorage.setItem('refresh_token', data.refresh_token)
          original.headers.Authorization = `Bearer ${data.access_token}`
          return api(original)
        } catch {
          localStorage.clear()
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(err)
  }
)

export default api

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
}

// User
export const userAPI = {
  getProfile: () => api.get('/user/profile'),
  update: (data) => api.put('/user/update', data),
  changePassword: (data) => api.put('/user/change-password', data),
  uploadPicture: (formData) => api.post('/user/upload-picture', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
}

// AI
export const aiAPI = {
  plantGuide: (plantName) => api.post('/ai/plant-guide', { plantName }),
  chat: (message) => api.post('/ai/chat', { message }),
  chatHistory: () => api.get('/ai/chat/history'),
}

// Plants
export const plantsAPI = {
  add: (data) => api.post('/plants/add', data),
  myPlants: () => api.get('/plants/my'),
  delete: (id) => api.delete(`/plants/${id}`),
}

// Notifications
export const notificationsAPI = {
  getAll: () => api.get('/notifications/'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  unreadCount: () => api.get('/notifications/unread-count'),
}

// Estimator
export const estimatorAPI = {
  calculate: (data) => api.post('/estimator/calculate', data),
  crops: () => api.get('/estimator/crops'),
}

// Image
export const imageAPI = {
  analyze: (formData) => api.post('/image/analyze', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
}

// Admin
export const adminAPI = {
  users: () => api.get('/admin/users'),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  updateRole: (id, role) => api.put(`/admin/users/${id}/role?role=${role}`),
  analytics: () => api.get('/admin/analytics'),
}
