'use client'

import { useState, useEffect } from 'react'
import { useAppStore } from '@/lib/store'
import { jobsAPI } from '@/lib/api'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Building2, Briefcase, Calendar, MapPin, DollarSign, Link, FileText } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AddJobModal() {
  const { 
    showAddJobModal, 
    setShowAddJobModal, 
    selectedJob, 
    setSelectedJob,
    addJob,
    updateJob
  } = useAppStore()

  const [formData, setFormData] = useState({
    company: '',
    role: '',
    status: 'applied' as 'applied' | 'interview' | 'offer' | 'rejected',
    notes: '',
    job_description: '',
    application_date: '',
    interview_date: '',
    offer_date: '',
    salary_range: '',
    location: '',
    job_url: ''
  })
  const [isLoading, setIsLoading] = useState(false)

  const isEditing = !!selectedJob

  useEffect(() => {
    if (selectedJob) {
      setFormData({
        company: selectedJob.company || '',
        role: selectedJob.role || '',
        status: selectedJob.status || 'applied',
        notes: selectedJob.notes || '',
        job_description: selectedJob.job_description || '',
        application_date: selectedJob.application_date || '',
        interview_date: selectedJob.interview_date || '',
        offer_date: selectedJob.offer_date || '',
        salary_range: selectedJob.salary_range || '',
        location: selectedJob.location || '',
        job_url: selectedJob.job_url || ''
      })
    } else {
      // Reset form for new job
      setFormData({
        company: '',
        role: '',
        status: 'applied',
        notes: '',
        job_description: '',
        application_date: new Date().toISOString().split('T')[0],
        interview_date: '',
        offer_date: '',
        salary_range: '',
        location: '',
        job_url: ''
      })
    }
  }, [selectedJob])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (isEditing) {
        const response = await jobsAPI.updateJob(selectedJob.id, formData)
        updateJob(response.job)
        toast.success('Job updated successfully!')
      } else {
        const response = await jobsAPI.createJob(formData)
        addJob(response.job)
        toast.success('Job added successfully!')
      }
      
      handleClose()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save job')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    setShowAddJobModal(false)
    setSelectedJob(null)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  return (
    <AnimatePresence>
      {showAddJobModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {isEditing ? 'Edit Job' : 'Add New Job'}
              </h2>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Company *
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={handleInputChange}
                      className="input-field pl-10"
                      placeholder="Enter company name"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Role *
                  </label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="text"
                      name="role"
                      value={formData.role}
                      onChange={handleInputChange}
                      className="input-field pl-10"
                      placeholder="Enter job title"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Status and Location */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    <option value="applied">Applied</option>
                    <option value="interview">Interview</option>
                    <option value="offer">Offer</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      className="input-field pl-10"
                      placeholder="e.g., San Francisco, CA"
                    />
                  </div>
                </div>
              </div>

              {/* Salary and URL */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Salary Range
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="text"
                      name="salary_range"
                      value={formData.salary_range}
                      onChange={handleInputChange}
                      className="input-field pl-10"
                      placeholder="e.g., $80,000 - $100,000"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Job URL
                  </label>
                  <div className="relative">
                    <Link className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="url"
                      name="job_url"
                      value={formData.job_url}
                      onChange={handleInputChange}
                      className="input-field pl-10"
                      placeholder="https://company.com/job-posting"
                    />
                  </div>
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Application Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="date"
                      name="application_date"
                      value={formData.application_date}
                      onChange={handleInputChange}
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Interview Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="date"
                      name="interview_date"
                      value={formData.interview_date}
                      onChange={handleInputChange}
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Offer Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="date"
                      name="offer_date"
                      value={formData.offer_date}
                      onChange={handleInputChange}
                      className="input-field pl-10"
                    />
                  </div>
                </div>
              </div>

              {/* Job Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Job Description
                </label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3 text-gray-400 h-4 w-4" />
                  <textarea
                    name="job_description"
                    value={formData.job_description}
                    onChange={handleInputChange}
                    className="input-field pl-10 h-24 resize-none"
                    placeholder="Paste the job description here for AI analysis..."
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  className="input-field h-20 resize-none"
                  placeholder="Add any additional notes..."
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleClose}
                  className="btn-secondary"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary flex items-center space-x-2"
                >
                  {isLoading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <>
                      <span>{isEditing ? 'Update Job' : 'Add Job'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
