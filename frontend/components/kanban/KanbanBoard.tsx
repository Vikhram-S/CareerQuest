import React, { useEffect, useState } from 'react'
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, closestCorners } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { motion } from 'framer-motion'
import { useJobStore } from '../../lib/store'
import { jobsAPI } from '../../lib/api'
import KanbanColumn from './KanbanColumn'
import JobCard from './JobCard'
import { FileText, Users, CheckCircle, XCircle, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import JobModal from './JobModal'

const KanbanBoard: React.FC = () => {
  const { jobs, setJobs, updateJob, setLoading, setError } = useJobStore()
  const [activeJob, setActiveJob] = useState<any>(null)
  const [showJobModal, setShowJobModal] = useState(false)
  const [editingJob, setEditingJob] = useState<any>(null)

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    setLoading(true)
    try {
      const response = await jobsAPI.getJobs()
      setJobs(response.jobs)
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to fetch jobs')
      toast.error('Failed to load jobs')
    } finally {
      setLoading(false)
    }
  }

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    const job = jobs.find(j => j.id === active.id)
    setActiveJob(job)
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveJob(null)

    if (!over || active.id === over.id) return

    const job = jobs.find(j => j.id === active.id)
    if (!job) return

    const newStatus = over.id as 'applied' | 'interview' | 'offer' | 'rejected'
    
    if (job.status === newStatus) return

    try {
      // Optimistic update
      updateJob(job.id, { status: newStatus })
      
      // API call
      await jobsAPI.updateJob(job.id, { status: newStatus })
      
      toast.success(`Job moved to ${newStatus}`)
    } catch (error: any) {
      // Revert on error
      updateJob(job.id, { status: job.status })
      toast.error('Failed to update job status')
    }
  }

  const handleAddJob = () => {
    setEditingJob(null)
    setShowJobModal(true)
  }

  const handleEditJob = (job: any) => {
    setEditingJob(job)
    setShowJobModal(true)
  }

  const handleJobSaved = () => {
    setShowJobModal(false)
    setEditingJob(null)
    fetchJobs() // Refresh the list
  }

  const columns = [
    {
      status: 'applied' as const,
      title: 'Applied',
      color: 'bg-blue-100 text-blue-600',
      icon: <FileText className="w-4 h-4" />,
    },
    {
      status: 'interview' as const,
      title: 'Interview',
      color: 'bg-yellow-100 text-yellow-600',
      icon: <Users className="w-4 h-4" />,
    },
    {
      status: 'offer' as const,
      title: 'Offer',
      color: 'bg-green-100 text-green-600',
      icon: <CheckCircle className="w-4 h-4" />,
    },
    {
      status: 'rejected' as const,
      title: 'Rejected',
      color: 'bg-red-100 text-red-600',
      icon: <XCircle className="w-4 h-4" />,
    },
  ]

  return (
    <>
      <DndContext
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {columns.map((column) => (
            <KanbanColumn
              key={column.status}
              status={column.status}
              title={column.title}
              color={column.color}
              icon={column.icon}
              onAddJob={column.status === 'applied' ? handleAddJob : undefined}
              onEditJob={handleEditJob}
            />
          ))}
        </div>

        <DragOverlay>
          {activeJob ? (
            <div className="transform rotate-3">
              <JobCard job={activeJob} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {showJobModal && (
        <JobModal
          job={editingJob}
          onClose={() => {
            setShowJobModal(false)
            setEditingJob(null)
          }}
          onSaved={handleJobSaved}
        />
      )}
    </>
  )
}

export default KanbanBoard
