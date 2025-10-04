'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { jobsAPI } from '@/lib/api'
import { motion } from 'framer-motion'
import { 
  Calendar, 
  MapPin, 
  DollarSign, 
  ExternalLink, 
  Edit, 
  Trash2,
  MoreVertical,
  Building2
} from 'lucide-react'
import toast from 'react-hot-toast'

interface JobCardProps {
  job: {
    id: number
    company: string
    role: string
    status: 'applied' | 'interview' | 'offer' | 'rejected'
    notes?: string
    application_date?: string
    interview_date?: string
    offer_date?: string
    salary_range?: string
    location?: string
    job_url?: string
    created_at: string
  }
}

export default function JobCard({ job }: JobCardProps) {
  const { deleteJob, setSelectedJob, setShowAddJobModal } = useAppStore()
  const [showMenu, setShowMenu] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleEdit = () => {
    setSelectedJob(job)
    setShowAddJobModal(true)
    setShowMenu(false)
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this job?')) return
    
    setIsDeleting(true)
    try {
      await jobsAPI.deleteJob(job.id)
      deleteJob(job.id)
      toast.success('Job deleted successfully!')
    } catch (error) {
      toast.error('Failed to delete job')
    } finally {
      setIsDeleting(false)
      setShowMenu(false)
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return null
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'applied': return 'status-applied'
      case 'interview': return 'status-interview'
      case 'offer': return 'status-offer'
      case 'rejected': return 'status-rejected'
      default: return 'status-applied'
    }
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={`kanban-card ${isDeleting ? 'opacity-50' : ''}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <Building2 className="h-4 w-4 text-gray-400" />
            <h3 className="font-semibold text-gray-900 text-sm truncate">
              {job.company}
            </h3>
          </div>
          <p className="text-gray-700 font-medium text-sm mb-2">
            {job.role}
          </p>
          <span className={`status-badge ${getStatusColor(job.status)} text-xs`}>
            {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
          </span>
        </div>

        {/* Menu Button */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <MoreVertical className="h-4 w-4 text-gray-400" />
          </button>

          {showMenu && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute right-0 top-8 w-32 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10"
            >
              <button
                onClick={handleEdit}
                className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                <Edit className="h-3 w-3" />
                <span>Edit</span>
              </button>
              <button
                onClick={handleDelete}
                className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3 w-3" />
                <span>Delete</span>
              </button>
            </motion.div>
          )}
        </div>
      </div>

      {/* Job Details */}
      <div className="space-y-2">
        {job.location && (
          <div className="flex items-center space-x-2 text-xs text-gray-600">
            <MapPin className="h-3 w-3" />
            <span className="truncate">{job.location}</span>
          </div>
        )}

        {job.salary_range && (
          <div className="flex items-center space-x-2 text-xs text-gray-600">
            <DollarSign className="h-3 w-3" />
            <span>{job.salary_range}</span>
          </div>
        )}

        {job.application_date && (
          <div className="flex items-center space-x-2 text-xs text-gray-600">
            <Calendar className="h-3 w-3" />
            <span>Applied {formatDate(job.application_date)}</span>
          </div>
        )}

        {job.interview_date && job.status === 'interview' && (
          <div className="flex items-center space-x-2 text-xs text-warning-600">
            <Calendar className="h-3 w-3" />
            <span>Interview {formatDate(job.interview_date)}</span>
          </div>
        )}

        {job.offer_date && job.status === 'offer' && (
          <div className="flex items-center space-x-2 text-xs text-success-600">
            <Calendar className="h-3 w-3" />
            <span>Offer {formatDate(job.offer_date)}</span>
          </div>
        )}
      </div>

      {/* Notes */}
      {job.notes && (
        <div className="mt-3 p-2 bg-gray-50 rounded text-xs text-gray-600">
          <p className="line-clamp-2">{job.notes}</p>
        </div>
      )}

      {/* Job URL */}
      {job.job_url && (
        <div className="mt-3">
          <a
            href={job.job_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1 text-xs text-primary-600 hover:text-primary-700"
          >
            <ExternalLink className="h-3 w-3" />
            <span>View Job</span>
          </a>
        </div>
      )}
    </motion.div>
  )
}
