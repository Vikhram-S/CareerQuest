import React from 'react'
import { motion } from 'framer-motion'
import { useJobStore } from '../../lib/store'
import { Trophy, Target, TrendingUp } from 'lucide-react'

const ProgressBar: React.FC = () => {
  const jobs = useJobStore((state) => state.jobs)
  
  const getProgressStats = () => {
    const total = jobs.length
    const applied = jobs.filter(j => j.status === 'applied').length
    const interview = jobs.filter(j => j.status === 'interview').length
    const offer = jobs.filter(j => j.status === 'offer').length
    const rejected = jobs.filter(j => j.status === 'rejected').length

    // Calculate progress percentage based on job advancement
    const progressScore = (applied * 0.25) + (interview * 0.5) + (offer * 0.75) + (rejected * 0)
    const maxScore = total * 0.75 // Maximum possible score if all jobs reach offer stage
    const percentage = total > 0 ? Math.round((progressScore / maxScore) * 100) : 0

    return {
      total,
      applied,
      interview,
      offer,
      rejected,
      percentage: Math.min(percentage, 100)
    }
  }

  const stats = getProgressStats()

  const getMotivationalMessage = () => {
    if (stats.total === 0) {
      return "Start your job search journey! 🚀"
    }
    if (stats.percentage < 25) {
      return "Keep applying! Every application counts 💪"
    }
    if (stats.percentage < 50) {
      return "Great progress! You're getting interviews 🎯"
    }
    if (stats.percentage < 75) {
      return "Excellent! You're close to offers 🏆"
    }
    return "Amazing! You're crushing it! 🔥"
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-purple-500 rounded-lg flex items-center justify-center">
            <Target className="w-4 h-4 text-white" />
          </div>
          <h3 className="font-semibold text-gray-900">Job Search Progress</h3>
        </div>
        <div className="text-2xl font-bold text-primary-600">
          {stats.percentage}%
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-4">
        <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stats.percentage}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="h-3 rounded-full bg-gradient-to-r from-primary-500 to-purple-500"
          />
        </div>
        <p className="text-sm text-gray-600 text-center">
          {getMotivationalMessage()}
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">{stats.applied}</div>
          <div className="text-xs text-gray-500">Applied</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-600">{stats.interview}</div>
          <div className="text-xs text-gray-500">Interview</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">{stats.offer}</div>
          <div className="text-xs text-gray-500">Offer</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
          <div className="text-xs text-gray-500">Rejected</div>
        </div>
      </div>

      {/* Achievement badges */}
      {stats.offer > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-4 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg flex items-center gap-2"
        >
          <Trophy className="w-5 h-5 text-yellow-600" />
          <div>
            <div className="font-medium text-yellow-800">Congratulations!</div>
            <div className="text-sm text-yellow-700">
              You have {stats.offer} job offer{stats.offer > 1 ? 's' : ''}! 🎉
            </div>
          </div>
        </motion.div>
      )}

      {stats.interview > 0 && stats.offer === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg flex items-center gap-2"
        >
          <TrendingUp className="w-5 h-5 text-blue-600" />
          <div>
            <div className="font-medium text-blue-800">Great Progress!</div>
            <div className="text-sm text-blue-700">
              You have {stats.interview} interview{stats.interview > 1 ? 's' : ''} scheduled! 🎯
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}

export default ProgressBar
