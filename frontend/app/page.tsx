'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAppStore } from '@/lib/store'
import { authAPI, jobsAPI, usersAPI } from '@/lib/api'
import Dashboard from '@/components/Dashboard'
import LoginForm from '@/components/LoginForm'
import SignupForm from '@/components/SignupForm'
import LoadingSpinner from '@/components/LoadingSpinner'

export default function Home() {
  const router = useRouter()
  const { 
    isAuthenticated, 
    user, 
    setAuth, 
    setJobs, 
    setStats,
    setLoading,
    isLoading 
  } = useAppStore()

  useEffect(() => {
    const initApp = async () => {
      if (isAuthenticated && user) {
        setLoading(true)
        try {
          // Load user data
          const [jobsResponse, statsResponse] = await Promise.all([
            jobsAPI.getJobs(),
            usersAPI.getStats()
          ])
          
          setJobs(jobsResponse.jobs)
          setStats(statsResponse.stats)
        } catch (error) {
          console.error('Failed to load user data:', error)
        } finally {
          setLoading(false)
        }
      }
    }

    initApp()
  }, [isAuthenticated, user, setAuth, setJobs, setStats, setLoading])

  if (isLoading) {
    return <LoadingSpinner />
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-success-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gradient mb-2">
              Job Tracker Pro
            </h1>
            <p className="text-gray-600">
              Track your job applications with a gamified experience
            </p>
          </div>
          <LoginForm />
        </div>
      </div>
    )
  }

  return <Dashboard />
}
