'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { motion } from 'framer-motion'
import { Brain, TrendingUp, Target, AlertCircle, CheckCircle } from 'lucide-react'

export default function AIInsightsWidget() {
  const { aiInsights, setShowAIInsightsModal } = useAppStore()
  const [isLoading, setIsLoading] = useState(false)

  if (!aiInsights) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Brain className="h-8 w-8 text-primary-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            AI Resume Insights
          </h3>
          <p className="text-gray-600 mb-4">
            Upload your resume and get AI-powered insights on job matches
          </p>
          <button
            onClick={() => setShowAIInsightsModal(true)}
            className="btn-primary flex items-center space-x-2 mx-auto"
          >
            <Brain className="h-4 w-4" />
            <span>Get AI Insights</span>
          </button>
        </div>
      </motion.div>
    )
  }

  const getMatchColor = (score: number) => {
    if (score >= 80) return 'text-success-600'
    if (score >= 60) return 'text-warning-600'
    return 'text-danger-600'
  }

  const getMatchBgColor = (score: number) => {
    if (score >= 80) return 'bg-success-50 border-success-200'
    if (score >= 60) return 'bg-warning-50 border-warning-200'
    return 'bg-danger-50 border-danger-200'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-primary-100 rounded-lg">
            <Brain className="h-5 w-5 text-primary-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              AI Resume Analysis
            </h3>
            <p className="text-sm text-gray-600">
              Based on your latest job application
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowAIInsightsModal(true)}
          className="btn-secondary text-sm"
        >
          Analyze New Job
        </button>
      </div>

      {/* Match Score */}
      <div className={`p-4 rounded-lg border-2 ${getMatchBgColor(aiInsights.matchScore)} mb-6`}>
        <div className="flex items-center justify-between mb-2">
          <span className="font-medium text-gray-900">Resume Match Score</span>
          <span className={`text-2xl font-bold ${getMatchColor(aiInsights.matchScore)}`}>
            {aiInsights.matchScore}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-1000 ${
              aiInsights.matchScore >= 80 
                ? 'bg-success-500' 
                : aiInsights.matchScore >= 60 
                ? 'bg-warning-500' 
                : 'bg-danger-500'
            }`}
            style={{ width: `${aiInsights.matchScore}%` }}
          />
        </div>
      </div>

      {/* Keywords Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Common Keywords */}
        <div>
          <div className="flex items-center space-x-2 mb-3">
            <CheckCircle className="h-4 w-4 text-success-600" />
            <h4 className="font-medium text-gray-900">Matching Keywords</h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {aiInsights.commonKeywords.slice(0, 8).map((keyword, index) => (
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
          <div className="flex items-center space-x-2 mb-3">
            <AlertCircle className="h-4 w-4 text-warning-600" />
            <h4 className="font-medium text-gray-900">Missing Keywords</h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {aiInsights.missingKeywords.slice(0, 8).map((keyword, index) => (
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
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2">Recommendations</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          {aiInsights.matchScore < 60 && (
            <li>• Consider updating your resume with the missing keywords</li>
          )}
          {aiInsights.missingKeywords.length > 5 && (
            <li>• Focus on gaining experience in the highlighted areas</li>
          )}
          {aiInsights.matchScore >= 80 && (
            <li>• Great match! Your resume aligns well with this position</li>
          )}
        </ul>
      </div>
    </motion.div>
  )
}
