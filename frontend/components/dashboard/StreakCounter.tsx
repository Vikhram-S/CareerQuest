import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useJobStore } from '../../lib/store'
import { Flame, Calendar, Target } from 'lucide-react'

const StreakCounter: React.FC = () => {
  const jobs = useJobStore((state) => state.jobs)
  const [streakCount, setStreakCount] = useState(0)
  const [todayApplications, setTodayApplications] = useState(0)

  useEffect(() => {
    calculateStreak()
  }, [jobs])

  const calculateStreak = () => {
    const today = new Date()
    const todayStr = today.toISOString().split('T')[0]
    
    // Count applications made today
    const todayJobs = jobs.filter(job => {
      const jobDate = new Date(job.created_at).toISOString().split('T')[0]
      return jobDate === todayStr
    })
    setTodayApplications(todayJobs.length)

    // Calculate streak (consecutive days with at least one application)
    const jobDates = jobs.map(job => new Date(job.created_at).toISOString().split('T')[0])
    const uniqueDates = [...new Set(jobDates)].sort().reverse()
    
    let streak = 0
    let currentDate = new Date()
    
    for (const dateStr of uniqueDates) {
      const jobDate = new Date(dateStr)
      const daysDiff = Math.floor((currentDate.getTime() - jobDate.getTime()) / (1000 * 60 * 60 * 24))
      
      if (daysDiff === streak) {
        streak++
        currentDate = jobDate
      } else {
        break
      }
    }
    
    setStreakCount(streak)
  }

  const getStreakMessage = () => {
    if (streakCount === 0) {
      return "Start your streak today!"
    }
    if (streakCount === 1) {
      return "Great start! Keep it going!"
    }
    if (streakCount < 7) {
      return "Building momentum! 🔥"
    }
    if (streakCount < 30) {
      return "Incredible consistency! 🚀"
    }
    return "You're unstoppable! 💪"
  }

  const getStreakEmoji = () => {
    if (streakCount === 0) return "💪"
    if (streakCount < 3) return "🔥"
    if (streakCount < 7) return "🚀"
    if (streakCount < 30) return "⚡"
    return "🏆"
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="card"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
            <Flame className="w-4 h-4 text-white" />
          </div>
          <h3 className="font-semibold text-gray-900">Application Streak</h3>
        </div>
        <div className="text-2xl font-bold text-orange-600">
          {streakCount} day{streakCount !== 1 ? 's' : ''}
        </div>
      </div>

      <div className="text-center mb-4">
        <div className="text-4xl mb-2">{getStreakEmoji()}</div>
        <p className="text-sm text-gray-600">{getStreakMessage()}</p>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">Today's applications</span>
          </div>
          <span className="font-semibold text-gray-900">{todayApplications}</span>
        </div>

        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">Total applications</span>
          </div>
          <span className="font-semibold text-gray-900">{jobs.length}</span>
        </div>
      </div>

      {/* Streak visualization */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
          <span>Streak Progress</span>
          <span>{streakCount}/30</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min((streakCount / 30) * 100, 100)}%` }}
            transition={{ duration: 0.5 }}
            className="h-2 rounded-full bg-gradient-to-r from-orange-500 to-red-500"
          />
        </div>
      </div>

      {/* Motivational message for today */}
      {todayApplications === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg"
        >
          <div className="text-center">
            <div className="text-sm font-medium text-blue-800 mb-1">
              Ready to apply today?
            </div>
            <div className="text-xs text-blue-700">
              Add your first job application to start your streak!
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}

export default StreakCounter
