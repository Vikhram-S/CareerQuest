'use client'

import { useAppStore } from '@/lib/store'
import { motion } from 'framer-motion'
import { Calendar, MapPin, DollarSign, ExternalLink, Building2 } from 'lucide-react'

export default function TimelineView() {
  const { jobs } = useAppStore()

  // Sort jobs by creation date (newest first)
  const sortedJobs = [...jobs].sort((a, b) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'applied': return 'bg-blue-500'
      case 'interview': return 'bg-yellow-500'
      case 'offer': return 'bg-green-500'
      case 'rejected': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'applied': return '📝'
      case 'interview': return '🎯'
      case 'offer': return '🎉'
      case 'rejected': return '❌'
      default: return '📋'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Application Timeline</h2>
        <p className="text-gray-600">
          Chronological view of your job applications
        </p>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>

        {sortedJobs.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No applications yet
            </h3>
            <p className="text-gray-600">
              Start tracking your job applications to see them here
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {sortedJobs.map((job, index) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative flex items-start space-x-4"
              >
                {/* Timeline Dot */}
                <div className="relative z-10">
                  <div className={`w-8 h-8 rounded-full ${getStatusColor(job.status)} flex items-center justify-center text-white text-sm font-medium shadow-lg`}>
                    {getStatusIcon(job.status)}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="card hover:shadow-md transition-shadow duration-200">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <Building2 className="h-4 w-4 text-gray-400" />
                          <h3 className="font-semibold text-gray-900">
                            {job.company}
                          </h3>
                        </div>
                        <p className="text-gray-700 font-medium mb-2">
                          {job.role}
                        </p>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span className="flex items-center space-x-1">
                            <Calendar className="h-3 w-3" />
                            <span>{formatDate(job.created_at)}</span>
                          </span>
                          <span className="text-gray-400">•</span>
                          <span>{formatTime(job.created_at)}</span>
                        </div>
                      </div>
                      <span className={`status-badge ${getStatusColor(job.status).replace('bg-', 'status-').replace('-500', '')} text-xs`}>
                        {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                      </span>
                    </div>

                    {/* Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                      {job.location && (
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <MapPin className="h-4 w-4" />
                          <span>{job.location}</span>
                        </div>
                      )}

                      {job.salary_range && (
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <DollarSign className="h-4 w-4" />
                          <span>{job.salary_range}</span>
                        </div>
                      )}

                      {job.application_date && (
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Calendar className="h-4 w-4" />
                          <span>Applied {new Date(job.application_date).toLocaleDateString()}</span>
                        </div>
                      )}

                      {job.interview_date && job.status === 'interview' && (
                        <div className="flex items-center space-x-2 text-sm text-warning-600">
                          <Calendar className="h-4 w-4" />
                          <span>Interview {new Date(job.interview_date).toLocaleDateString()}</span>
                        </div>
                      )}

                      {job.offer_date && job.status === 'offer' && (
                        <div className="flex items-center space-x-2 text-sm text-success-600">
                          <Calendar className="h-4 w-4" />
                          <span>Offer {new Date(job.offer_date).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>

                    {/* Notes */}
                    {job.notes && (
                      <div className="mb-3 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-700">{job.notes}</p>
                      </div>
                    )}

                    {/* Job URL */}
                    {job.job_url && (
                      <div className="flex items-center space-x-2">
                        <a
                          href={job.job_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1 text-sm text-primary-600 hover:text-primary-700"
                        >
                          <ExternalLink className="h-4 w-4" />
                          <span>View Job Posting</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
