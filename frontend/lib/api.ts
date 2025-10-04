import axios from 'axios'
import { useAppStore } from './store'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = useAppStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAppStore.getState().clearAuth()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  signup: async (data: { email: string; password: string; name: string }) => {
    const response = await api.post('/auth/signup', data)
    return response.data
  },

  login: async (data: { email: string; password: string }) => {
    const response = await api.post('/auth/login', data)
    return response.data
  },

  getMe: async () => {
    const response = await api.get('/auth/me')
    return response.data
  },
}

// Jobs API
export const jobsAPI = {
  getJobs: async () => {
    const response = await api.get('/jobs')
    return response.data
  },

  getJob: async (id: number) => {
    const response = await api.get(`/jobs/${id}`)
    return response.data
  },

  createJob: async (data: Partial<Job>) => {
    const response = await api.post('/jobs', data)
    return response.data
  },

  updateJob: async (id: number, data: Partial<Job>) => {
    const response = await api.put(`/jobs/${id}`, data)
    return response.data
  },

  deleteJob: async (id: number) => {
    const response = await api.delete(`/jobs/${id}`)
    return response.data
  },

  searchJobs: async (query: string) => {
    const response = await api.get(`/jobs/search/${encodeURIComponent(query)}`)
    return response.data
  },
}

// Users API
export const usersAPI = {
  getStats: async () => {
    const response = await api.get('/users/stats')
    return response.data
  },

  uploadResume: async (file: File) => {
    const formData = new FormData()
    formData.append('resume', file)
    
    const response = await api.post('/users/upload-resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  getAIInsights: async (jobDescription: string) => {
    const response = await api.post('/users/ai-insights', { jobDescription })
    return response.data
  },
}

export default api