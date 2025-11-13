import { useState, useEffect } from 'react'

export default function AnalysisResults({ refresh }) {
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchAnalysis = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('http://localhost:8000/api/analysis/latest/')
      if (response.ok) {
        const data = await response.json()
        setAnalysis(data)
      } else if (response.status === 404) {
        setAnalysis(null)
      } else {
        setError('Failed to fetch analysis')
      }
    } catch (err) {
      setError('Error: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnalysis()
  }, [refresh])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return <div className="text-red-600">{error}</div>
  }

  if (!analysis) {
    return (
      <div className="text-gray-500 text-center py-8">
        No analysis yet. Click "Analyze Tickets" to start!
      </div>
    )
  }

  const getPriorityColor = (priority) => {
    const colors = {
      high: 'bg-red-100 text-red-800 border-red-200',
      medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      low: 'bg-green-100 text-green-800 border-green-200'
    }
    return colors[priority] || 'bg-gray-100 text-gray-800 border-gray-200'
  }

  const getCategoryColor = (category) => {
    const colors = {
      bug: 'bg-purple-100 text-purple-800',
      billing: 'bg-blue-100 text-blue-800',
      'feature request': 'bg-indigo-100 text-indigo-800',
      other: 'bg-gray-100 text-gray-800'
    }
    return colors[category] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">Summary</h3>
        <p className="text-blue-800">{analysis.summary}</p>
        <p className="text-xs text-blue-600 mt-2">
          Analyzed on {new Date(analysis.created_at).toLocaleString()}
        </p>
      </div>

      {/* Ticket Analyses */}
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-900">Ticket Details</h3>
        {analysis.ticket_analyses.map((ta) => (
          <div
            key={ta.id}
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <h4 className="font-semibold text-gray-900 mb-2">
              {ta.ticket.title}
            </h4>
            
            <div className="flex gap-2 mb-3">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(ta.category)}`}>
                {ta.category}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getPriorityColor(ta.priority)}`}>
                {ta.priority} priority
              </span>
            </div>

            {ta.notes && (
              <p className="text-sm text-gray-600 italic">{ta.notes}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
