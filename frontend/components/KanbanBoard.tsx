'use client'

import { useState } from 'react'
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd'
import { useAppStore } from '@/lib/store'
import { jobsAPI } from '@/lib/api'
import JobCard from './JobCard'
import { motion } from 'framer-motion'
import { Plus, Search } from 'lucide-react'
import toast from 'react-hot-toast'

const columns = [
  { id: 'applied', title: 'Applied', color: 'blue' },
  { id: 'interview', title: 'Interview', color: 'yellow' },
  { id: 'offer', title: 'Offer', color: 'green' },
  { id: 'rejected', title: 'Rejected', color: 'red' }
]

export default function KanbanBoard() {
  const { 
    jobs, 
    searchQuery, 
    setJobs, 
    updateJob, 
    setShowAddJobModal 
  } = useAppStore()

  const [isDragging, setIsDragging] = useState(false)

  // Filter jobs based on search query
  const filteredJobs = jobs.filter(job => 
    job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
    job.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    job.notes?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Group jobs by status
  const jobsByStatus = columns.reduce((acc, column) => {
    acc[column.id] = filteredJobs.filter(job => job.status === column.id)
    return acc
  }, {} as Record<string, typeof jobs>)

  const handleDragEnd = async (result: any) => {
    setIsDragging(false)
    
    if (!result.destination) return

    const { source, destination, draggableId } = result
    
    // If dropped in the same position, do nothing
    if (source.droppableId === destination.droppableId && 
        source.index === destination.index) {
      return
    }

    const jobId = parseInt(draggableId)
    const newStatus = destination.droppableId as 'applied' | 'interview' | 'offer' | 'rejected'

    try {
      // Optimistically update the UI
      const updatedJobs = jobs.map(job => 
        job.id === jobId ? { ...job, status: newStatus } : job
      )
      setJobs(updatedJobs)

      // Update on server
      await jobsAPI.updateJob(jobId, { status: newStatus })
      
      toast.success('Job status updated successfully!')
    } catch (error) {
      // Revert on error
      setJobs(jobs)
      toast.error('Failed to update job status')
    }
  }

  const handleDragStart = () => {
    setIsDragging(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Job Applications</h2>
          <p className="text-gray-600">
            Drag and drop jobs between columns to update their status
          </p>
        </div>
        <button
          onClick={() => setShowAddJobModal(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Job</span>
        </button>
      </div>

      {/* Search Results Info */}
      {searchQuery && (
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <Search className="h-4 w-4" />
          <span>
            Found {filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''} matching "{searchQuery}"
          </span>
        </div>
      )}

      {/* Kanban Board */}
      <DragDropContext onDragEnd={handleDragEnd} onDragStart={handleDragStart}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {columns.map((column) => (
            <motion.div
              key={column.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`kanban-column bg-${column.color}-50 border-${column.color}-200`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full bg-${column.color}-500`} />
                  <h3 className="font-semibold text-gray-900">{column.title}</h3>
                </div>
                <span className={`text-sm font-medium text-${column.color}-600 bg-${column.color}-100 px-2 py-1 rounded-full`}>
                  {jobsByStatus[column.id]?.length || 0}
                </span>
              </div>

              {/* Droppable Area */}
              <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`min-h-[400px] transition-colors duration-200 ${
                      snapshot.isDraggingOver 
                        ? `bg-${column.color}-100 border-2 border-dashed border-${column.color}-300` 
                        : ''
                    }`}
                  >
                    {jobsByStatus[column.id]?.map((job, index) => (
                      <Draggable key={job.id} draggableId={job.id.toString()} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`mb-3 ${
                              snapshot.isDragging ? 'rotate-2 shadow-lg' : ''
                            } transition-transform duration-200`}
                          >
                            <JobCard job={job} />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                    
                    {/* Empty State */}
                    {jobsByStatus[column.id]?.length === 0 && (
                      <div className="text-center py-8 text-gray-400">
                        <div className="text-4xl mb-2">📋</div>
                        <p className="text-sm">No jobs in this column</p>
                      </div>
                    )}
                  </div>
                )}
              </Droppable>
            </motion.div>
          ))}
        </div>
      </DragDropContext>

      {/* Global Drag Overlay */}
      {isDragging && (
        <div className="fixed inset-0 bg-black bg-opacity-10 pointer-events-none z-50" />
      )}
    </div>
  )
}
