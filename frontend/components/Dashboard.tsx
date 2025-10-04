'use client'

import { useState, useEffect } from 'react'
import { useAppStore } from '@/lib/store'
import { usersAPI } from '@/lib/api'
import Navbar from './Navbar'
import KanbanBoard from './KanbanBoard'
import StatsCards from './StatsCards'
import ProgressBar from './ProgressBar'
import AIInsightsWidget from './AIInsightsWidget'
import TimelineView from './TimelineView'
import AddJobModal from './AddJobModal'
import AIInsightsModal from './AIInsightsModal'
import { motion } from 'framer-motion'

export default function Dashboard() {
  const { 
    user, 
    stats, 
    setStats, 
    showAddJobModal, 
    setShowAddJobModal,
    showAIInsightsModal,
    setShowAIInsightsModal
  } = useAppStore()

  const [activeView, setActiveView] = useState<'kanban' | 'timeline'>('kanban')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    setIsLoading(true)
    try {
      const response = await usersAPI.getStats()
      setStats(response.stats)
    } catch (error) {
      console.error('Failed to load stats:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name}! 👋
          </h1>
          <p className="text-gray-600">
            Track your job applications and land your dream job
          </p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <StatsCards />
        </motion.div>

        {/* Progress Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <ProgressBar />
        </motion.div>

        {/* AI Insights Widget */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8"
        >
          <AIInsightsWidget />
        </motion.div>

        {/* View Toggle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-6"
        >
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
            <button
              onClick={() => setActiveView('kanban')}
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                activeView === 'kanban'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Kanban Board
            </button>
            <button
              onClick={() => setActiveView('timeline')}
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                activeView === 'timeline'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Timeline View
            </button>
          </div>
        </motion.div>

        {/* Main Content */}
        <motion.div
          key={activeView}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {activeView === 'kanban' ? <KanbanBoard /> : <TimelineView />}
        </motion.div>
      </div>

      {/* Modals */}
      {showAddJobModal && <AddJobModal />}
      {showAIInsightsModal && <AIInsightsModal />}
    </div>
  )
}
