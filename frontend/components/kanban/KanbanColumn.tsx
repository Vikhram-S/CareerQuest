import React from 'react'
import { useDroppable } from '@dnd-kit/core'
import { motion } from 'framer-motion'
import { useJobStore } from '../../lib/store'
import JobCard from './JobCard'
import { Plus, TrendingUp } from 'lucide-react'

interface KanbanColumnProps {
  status: 'applied' | 'interview' | 'offer' | 'rejected'
  title: string
  color: string
  icon: React.ReactNode
  onAddJob?: () => void
  onEditJob?: (job: any) => void
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({
  status,
  title,
  color,
  icon,
  onAddJob,
  onEditJob,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  })

  const jobs = useJobStore((state) => state.getJobsByStatus(status))

  const getStatusStats = () => {
    const totalJobs = useJobStore.getState().jobs.length
    const statusJobs = jobs.length
    const percentage = totalJobs > 0 ? Math.round((statusJobs / totalJobs) * 100) : 0
    
    return { statusJobs, percentage }
  }

  const { statusJobs, percentage } = getStatusStats()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="kanban-column"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
            {icon}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{title}</h3>
            <p className="text-sm text-gray-500">{statusJobs} jobs</p>
          </div>
        </div>
        
        {status === 'applied' && onAddJob && (
          <button
            onClick={onAddJob}
            className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
            title="Add new job"
          >
            <Plus className="w-4 h-4 text-gray-600" />
          </button>
        )}
      </div>

      {/* Progress bar for this column */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
          <span>Progress</span>
          <span>{percentage}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-1.5">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className={`h-1.5 rounded-full ${color.replace('bg-', 'bg-').replace('-100', '-500')}`}
          />
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={`min-h-[400px] transition-colors duration-200 ${
          isOver ? 'bg-blue-50 border-2 border-blue-300 border-dashed' : ''
        }`}
      >
        {jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-gray-400">
            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-2">
              {icon}
            </div>
            <p className="text-sm">No jobs yet</p>
            {status === 'applied' && (
              <p className="text-xs text-gray-400">Add your first job!</p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onEdit={onEditJob}
              />
            ))}
          </div>
        )}
      </div>

      {/* Column footer with stats */}
      <div className="mt-4 pt-3 border-t border-gray-200">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>This week</span>
          </div>
          <span>{statusJobs} jobs</span>
        </div>
      </div>
    </motion.div>
  )
}

export default KanbanColumn
