import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface User {
  id: number
  email: string
  name: string
}

export interface Job {
  id: number
  company: string
  role: string
  status: 'applied' | 'interview' | 'offer' | 'rejected'
  notes?: string
  job_description?: string
  application_date?: string
  interview_date?: string
  offer_date?: string
  salary_range?: string
  location?: string
  job_url?: string
  created_at: string
  updated_at: string
}

export interface UserStats {
  jobCounts: {
    applied: number
    interview: number
    offer: number
    rejected: number
  }
  todayApplications: number
  weekApplications: number
  progressPercentage: number
}

export interface AIInsights {
  matchScore: number
  commonKeywords: string[]
  missingKeywords: string[]
  resumeKeywords: string[]
  jobKeywords: string[]
}

interface AppState {
  // Auth state
  user: User | null
  token: string | null
  isAuthenticated: boolean
  
  // Jobs state
  jobs: Job[]
  isLoading: boolean
  
  // User stats
  stats: UserStats | null
  
  // AI insights
  aiInsights: AIInsights | null
  
  // UI state
  searchQuery: string
  selectedJob: Job | null
  showAddJobModal: boolean
  showAIInsightsModal: boolean
  
  // Actions
  setAuth: (user: User, token: string) => void
  clearAuth: () => void
  setJobs: (jobs: Job[]) => void
  addJob: (job: Job) => void
  updateJob: (job: Job) => void
  deleteJob: (jobId: number) => void
  setStats: (stats: UserStats) => void
  setAIInsights: (insights: AIInsights) => void
  setSearchQuery: (query: string) => void
  setSelectedJob: (job: Job | null) => void
  setShowAddJobModal: (show: boolean) => void
  setShowAIInsightsModal: (show: boolean) => void
  setLoading: (loading: boolean) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      token: null,
      isAuthenticated: false,
      jobs: [],
      isLoading: false,
      stats: null,
      aiInsights: null,
      searchQuery: '',
      selectedJob: null,
      showAddJobModal: false,
      showAIInsightsModal: false,

      // Actions
      setAuth: (user, token) => set({ 
        user, 
        token, 
        isAuthenticated: true 
      }),
      
      clearAuth: () => set({ 
        user: null, 
        token: null, 
        isAuthenticated: false,
        jobs: [],
        stats: null,
        aiInsights: null
      }),
      
      setJobs: (jobs) => set({ jobs }),
      
      addJob: (job) => set((state) => ({ 
        jobs: [job, ...state.jobs] 
      })),
      
      updateJob: (updatedJob) => set((state) => ({
        jobs: state.jobs.map(job => 
          job.id === updatedJob.id ? updatedJob : job
        )
      })),
      
      deleteJob: (jobId) => set((state) => ({
        jobs: state.jobs.filter(job => job.id !== jobId)
      })),
      
      setStats: (stats) => set({ stats }),
      
      setAIInsights: (insights) => set({ aiInsights: insights }),
      
      setSearchQuery: (query) => set({ searchQuery: query }),
      
      setSelectedJob: (job) => set({ selectedJob: job }),
      
      setShowAddJobModal: (show) => set({ showAddJobModal: show }),
      
      setShowAIInsightsModal: (show) => set({ showAIInsightsModal: show }),
      
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'job-tracker-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)