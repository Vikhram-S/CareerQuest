'use client'

import { useAppStore } from '@/lib/store'
import { motion } from 'framer-motion'
import { Target, TrendingUp } from 'lucide-react'

export default function ProgressBar() {
  const { stats } = useAppStore()

  if (!stats) return null

  const totalJobs = Object.values(stats.jobCounts).reduce((sum, count) => sum + count, 0)
  const offers = stats.jobCounts.offer || 0
  const interviews = stats.jobCounts.interview || 0
  
  // Calculate progress based on job pipeline
  const progressPercentage = totalJobs > 0 ? Math.round(((offers * 2 + interviews) / (totalJobs * 2)) * 100) : 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-primary-100 rounded-lg">
            <Target className="h-5 w-5 text-primary-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Job Application Progress
            </h3>
            <p className="text-sm text-gray-600">
              Track your journey to success
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-primary-600">
            {progressPercentage}%
          </div>
          <div className="text-sm text-gray-600">
            Complete
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="progress-bar">
          <motion.div
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Progress Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <div className="text-lg font-semibold text-gray-900">
            {totalJobs}
          </div>
          <div className="text-sm text-gray-600">
            Total Applications
          </div>
        </div>
        <div className="text-center">
          <div className="text-lg font-semibold text-warning-600">
            {interviews}
          </div>
          <div className="text-sm text-gray-600">
            Interviews
          </div>
        </div>
        <div className="text-center">
          <div className="text-lg font-semibold text-success-600">
            {offers}
          </div>
          <div className="text-sm text-gray-600">
            Offers
          </div>
        </div>
      </div>

      {/* Motivational Message */}
      {progressPercentage > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-4 p-3 bg-gradient-to-r from-primary-50 to-success-50 rounded-lg border border-primary-200"
        >
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-4 w-4 text-primary-600" />
            <span className="text-sm font-medium text-primary-800">
              {progressPercentage >= 80 
                ? "🎉 You're doing amazing! Keep up the great work!"
                : progressPercentage >= 50
                ? "🚀 Great progress! You're on the right track!"
                : "💪 Every application is a step closer to your goal!"
              }
            </span>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
