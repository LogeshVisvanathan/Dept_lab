import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' })

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('mca_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

export const authAPI     = { login: d => api.post('/auth/login', d) }
export const labsAPI     = { getAll: () => api.get('/labs'), getMachines: id => api.get(`/labs/${id}/machines`) }
export const sessionsAPI = { getAll: p => api.get('/sessions', { params: p }), start: d => api.post('/sessions/start', d), end: d => api.post('/sessions/end', d) }
export const analyticsAPI= { hourly: () => api.get('/analytics/hourly'), heatmap: () => api.get('/analytics/heatmap'), weekly: () => api.get('/analytics/weekly') }
export const agentsAPI   = { getAll: () => api.get('/agents'), events: () => api.get('/agents/events') }

export default api
