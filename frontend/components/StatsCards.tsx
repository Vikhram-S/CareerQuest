'use client'

import { useAppStore } from '@/lib/store'
import { motion } from 'framer-motion'
import { 
  Briefcase, 
  Calendar, 
  TrendingUp, 
  Target,
  Clock,
  Award
} from 'lucide-react'

export default function StatsCards() {
  const { stats } = useAppStore()

  if (!stats) return null

  const cards = [
    {
      title: 'Total Applications',
      value: Object.values(stats.jobCounts).reduce((sum, count) => sum + count, 0),
      icon: Briefcase,
      color: 'blue',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600'
    },
    {
      title: 'This Week',
      value: stats.weekApplications,
      icon: Calendar,
      color: 'green',
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600'
    },
    {
      title: 'Progress',
      value: `${stats.progressPercentage}%`,
      icon: TrendingUp,
      color: 'purple',
      bgColor: 'bg-purple-50',
      iconColor: 'text-purple-600'
    },
    {
      title: 'Offers',
      value: stats.jobCounts.offer || 0,
      icon: Award,
      color: 'yellow',
      bgColor: 'bg-yellow-50',
      iconColor: 'text-yellow-600'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, index) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className={`${card.bgColor} rounded-xl p-6 border border-gray-200 hover:shadow-md transition-shadow duration-200`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">
                {card.title}
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {card.value}
              </p>
            </div>
            <div className={`${card.iconColor} p-3 rounded-lg bg-white`}>
              <card.icon className="h-6 w-6" />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )
}
