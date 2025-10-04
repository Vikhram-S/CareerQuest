'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { usersAPI } from '@/lib/api'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Upload, Brain, FileText, AlertCircle, CheckCircle } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'

export default function AIInsightsModal() {
  const { 
    showAIInsightsModal, 
    setShowAIInsightsModal, 
    setAIInsights,
    aiInsights 
  } = useAppStore()

  const [step, setStep] = useState<'upload' | 'analyze' | 'results'>('upload')
  const [jobDescription, setJobDescription] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setUploadedFile(acceptedFiles[0])
        toast.success('Resume uploaded successfully!')
      }
    }
  })

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) {
      toast.error('Please enter a job description')
      return
    }

    setIsAnalyzing(true)
    setStep('analyze')

    try {
      // First upload resume if provided
      if (uploadedFile) {
        await usersAPI.uploadResume(uploadedFile)
      }

      // Get AI insights
      const response = await usersAPI.getAIInsights(jobDescription)
      setAIInsights(response)
      setStep('results')
      toast.success('Analysis complete!')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Analysis failed')
      setStep('upload')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleClose = () => {
    setShowAIInsightsModal(false)
    setStep('upload')
    setJobDescription('')
    setUploadedFile(null)
  }

  const getMatchColor = (score: number) => {
    if (score >= 80) return 'text-success-600'
    if (score >= 60) return 'text-warning-600'
    return 'text-danger-600'
  }

  return (
    <AnimatePresence>
      {showAIInsightsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-primary-100 rounded-lg">
                  <Brain className="h-5 w-5 text-primary-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    AI Resume Analysis
                  </h2>
                  <p className="text-sm text-gray-600">
                    Get insights on how your resume matches job requirements
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              {step === 'upload' && (
                <div className="space-y-6">
                  {/* Resume Upload */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                      Upload Your Resume (Optional)
                    </h3>
                    <div
                      {...getRootProps()}
                      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                        isDragActive
                          ? 'border-primary-400 bg-primary-50'
                          : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
                      }`}
                    >
                      <input {...getInputProps()} />
                      <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      {uploadedFile ? (
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {uploadedFile.name}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Click to replace or drag another file
                          </p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {isDragActive
                              ? 'Drop your resume here'
                              : 'Drag & drop your resume here, or click to select'
                            }
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            PDF files only, max 5MB
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Job Description */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                      Job Description *
                    </h3>
                    <div className="relative">
                      <FileText className="absolute left-3 top-3 text-gray-400 h-4 w-4" />
                      <textarea
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        className="input-field pl-10 h-32 resize-none"
                        placeholder="Paste the job description here for analysis..."
                        required
                      />
                    </div>
                  </div>

                  {/* Analyze Button */}
                  <div className="flex justify-end">
                    <button
                      onClick={handleAnalyze}
                      disabled={!jobDescription.trim()}
                      className="btn-primary flex items-center space-x-2"
                    >
                      <Brain className="h-4 w-4" />
                      <span>Analyze Resume</span>
                    </button>
                  </div>
                </div>
              )}

              {step === 'analyze' && (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Analyzing your resume...
                  </h3>
                  <p className="text-gray-600">
                    This may take a few moments
                  </p>
                </div>
              )}

              {step === 'results' && aiInsights && (
                <div className="space-y-6">
                  {/* Match Score */}
                  <div className="text-center p-6 bg-gray-50 rounded-lg">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Resume Match Score
                    </h3>
                    <div className={`text-4xl font-bold ${getMatchColor(aiInsights.matchScore)} mb-2`}>
                      {aiInsights.matchScore}%
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                      <div
                        className={`h-3 rounded-full transition-all duration-1000 ${
                          aiInsights.matchScore >= 80 
                            ? 'bg-success-500' 
                            : aiInsights.matchScore >= 60 
                            ? 'bg-warning-500' 
                            : 'bg-danger-500'
                        }`}
                        style={{ width: `${aiInsights.matchScore}%` }}
                      />
                    </div>
                    <p className="text-sm text-gray-600">
                      {aiInsights.matchScore >= 80 
                        ? 'Excellent match! Your resume aligns well with this position.'
                        : aiInsights.matchScore >= 60 
                        ? 'Good match! Consider highlighting more relevant skills.'
                        : 'Consider updating your resume to better match the job requirements.'
                      }
                    </p>
                  </div>

                  {/* Keywords Analysis */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Matching Keywords */}
                    <div>
                      <div className="flex items-center space-x-2 mb-4">
                        <CheckCircle className="h-5 w-5 text-success-600" />
                        <h4 className="font-medium text-gray-900">
                          Matching Keywords ({aiInsights.commonKeywords.length})
                        </h4>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {aiInsights.commonKeywords.map((keyword, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-success-100 text-success-800 text-xs rounded-full"
                          >
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Missing Keywords */}
                    <div>
                      <div className="flex items-center space-x-2 mb-4">
                        <AlertCircle className="h-5 w-5 text-warning-600" />
                        <h4 className="font-medium text-gray-900">
                          Missing Keywords ({aiInsights.missingKeywords.length})
                        </h4>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {aiInsights.missingKeywords.map((keyword, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-warning-100 text-warning-800 text-xs rounded-full"
                          >
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-3">Recommendations</h4>
                    <ul className="text-sm text-gray-700 space-y-2">
                      {aiInsights.matchScore < 60 && (
                        <li>• Update your resume to include the missing keywords naturally</li>
                      )}
                      {aiInsights.missingKeywords.length > 5 && (
                        <li>• Consider gaining experience in the highlighted skill areas</li>
                      )}
                      {aiInsights.commonKeywords.length > 10 && (
                        <li>• Great! You have many relevant skills - make sure to highlight them prominently</li>
                      )}
                      <li>• Tailor your cover letter to emphasize the matching keywords</li>
                      <li>• Use the job description language in your application materials</li>
                    </ul>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end space-x-3">
                    <button
                      onClick={() => setStep('upload')}
                      className="btn-secondary"
                    >
                      Analyze Another Job
                    </button>
                    <button
                      onClick={handleClose}
                      className="btn-primary"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
