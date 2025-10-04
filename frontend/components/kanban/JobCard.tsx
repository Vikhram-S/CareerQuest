import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useJobStore } from '../../lib/store'
import { jobsAPI } from '../../lib/api'
import { Building2, MapPin, Calendar, Edit, Trash2, MoreVertical } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import Button from '../ui/Button'

interface JobCardProps {
  job: {
    id: string
    company: string
    role: string
    status: 'applied' | 'interview' | 'offer' | 'rejected'
    notes?: string
    created_at: string
    updated_at: string
  }
  onEdit?: (job: any) => void
}

const JobCard: React.FC<JobCardProps> = ({ job, onEdit }) => {
  const [showMenu, setShowMenu] = useState(false)
  const { deleteJob } = useJobStore()

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'applied':
        return 'status-applied'
      case 'interview':
        return 'status-interview'
      case 'offer':
        return 'status-offer'
      case 'rejected':
        return 'status-rejected'
      default:
        return 'status-applied'
    }
  }

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await jobsAPI.deleteJob(job.id)
        deleteJob(job.id)
        toast.success('Job deleted successfully')
      } catch (error: any) {
        toast.error(error.response?.data?.error || 'Failed to delete job')
      }
    }
    setShowMenu(false)
  }

  const handleEdit = () => {
    onEdit?.(job)
    setShowMenu(false)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      whileHover={{ y: -2 }}
      className="job-card group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
            <Building2 className="w-4 h-4 text-primary-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{job.company}</h3>
            <p className="text-sm text-gray-600">{job.role}</p>
          </div>
        </div>
        
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <MoreVertical className="w-4 h-4 text-gray-400" />
          </button>
          
          {showMenu && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-10 min-w-[120px]"
            >
              <button
                onClick={handleEdit}
                className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
              >
                <Edit className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={handleDelete}
                className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-red-600"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </motion.div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between mb-3">
        <span className={`status-badge ${getStatusColor(job.status)}`}>
          {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
        </span>
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Calendar className="w-3 h-3" />
          {format(new Date(job.created_at), 'MMM d')}
        </div>
      </div>

      {job.notes && (
        <p className="text-sm text-gray-600 line-clamp-2">{job.notes}</p>
      )}

      {/* Progress indicator */}
      <div className="mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Progress</span>
          <span>
            {job.status === 'applied' && '25%'}
            {job.status === 'interview' && '50%'}
            {job.status === 'offer' && '75%'}
            {job.status === 'rejected' && '0%'}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
          <div
            className={`h-1.5 rounded-full transition-all duration-300 ${
              job.status === 'applied' ? 'bg-blue-500 w-1/4' :
              job.status === 'interview' ? 'bg-yellow-500 w-1/2' :
              job.status === 'offer' ? 'bg-green-500 w-3/4' :
              'bg-red-500 w-0'
            }`}
          />
        </div>
      </div>
    </motion.div>
  )
}

export default JobCard
