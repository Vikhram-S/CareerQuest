import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useJobStore } from '../../lib/store'
import { jobsAPI } from '../../lib/api'
import Button from '../ui/Button'
import Input from '../ui/Input'
import { X, Building2, Briefcase, FileText } from 'lucide-react'
import toast from 'react-hot-toast'

interface JobModalProps {
  job?: any
  onClose: () => void
  onSaved: () => void
}

const JobModal: React.FC<JobModalProps> = ({ job, onClose, onSaved }) => {
  const [formData, setFormData] = useState({
    company: '',
    role: '',
    status: 'applied' as 'applied' | 'interview' | 'offer' | 'rejected',
    notes: '',
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const { addJob, updateJob } = useJobStore()

  useEffect(() => {
    if (job) {
      setFormData({
        company: job.company || '',
        role: job.role || '',
        status: job.status || 'applied',
        notes: job.notes || '',
      })
    }
  }, [job])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.company.trim()) {
      newErrors.company = 'Company is required'
    }

    if (!formData.role.trim()) {
      newErrors.role = 'Role is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setLoading(true)
    try {
      if (job) {
        // Update existing job
        const response = await jobsAPI.updateJob(job.id, formData)
        updateJob(job.id, response.job)
        toast.success('Job updated successfully')
      } else {
        // Create new job
        const response = await jobsAPI.createJob(formData)
        addJob(response.job)
        toast.success('Job created successfully')
      }
      onSaved()
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to save job'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                {job ? 'Edit Job' : 'Add New Job'}
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Company"
                name="company"
                value={formData.company}
                onChange={handleChange}
                error={errors.company}
                icon={<Building2 className="w-5 h-5 text-gray-400" />}
                placeholder="Enter company name"
              />

              <Input
                label="Role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                error={errors.role}
                icon={<Briefcase className="w-5 h-5 text-gray-400" />}
                placeholder="Enter job role"
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="applied">Applied</option>
                  <option value="interview">Interview</option>
                  <option value="offer">Offer</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Add any notes about this job..."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={onClose}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={loading}
                  className="flex-1"
                >
                  {job ? 'Update Job' : 'Add Job'}
                </Button>
              </div>
            </form>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default JobModal
