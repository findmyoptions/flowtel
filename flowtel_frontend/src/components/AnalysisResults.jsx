import { useState, useEffect } from 'react'

export default function AnalysisResults({ refresh, analyzing }) {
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

  if (loading || analyzing) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-200 border-t-blue-600 mb-4"></div>
        <p className="text-slate-600 font-medium">{analyzing ? 'Analyzing tickets...' : 'Loading results...'}</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 text-red-700">
        {error}
      </div>
    )
  }

  if (!analysis) {
    return (
      <div className="text-center py-12 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200">
        <svg className="w-16 h-16 mx-auto text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <p className="text-slate-500 font-medium">No analysis yet</p>
        <p className="text-slate-400 text-sm mt-1">Click "Analyze Tickets" to start!</p>
      </div>
    )
  }

  const getPriorityColor = (priority) => {
    const colors = {
      high: 'bg-red-100 text-red-800 border-red-300',
      medium: 'bg-amber-100 text-amber-800 border-amber-300',
      low: 'bg-emerald-100 text-emerald-800 border-emerald-300'
    }
    return colors[priority] || 'bg-slate-100 text-slate-800 border-slate-300'
  }

  const getCategoryColor = (category) => {
    const colors = {
      bug: 'bg-purple-100 text-purple-800',
      billing: 'bg-blue-100 text-blue-800',
      'feature request': 'bg-indigo-100 text-indigo-800',
      other: 'bg-slate-100 text-slate-800'
    }
    return colors[category] || 'bg-slate-100 text-slate-800'
  }

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-300 rounded-xl p-5 shadow-sm">
        <div className="flex items-start">
          <svg className="w-6 h-6 text-blue-600 mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <div className="flex-1">
            <h3 className="font-bold text-blue-900 mb-2 text-lg">Summary</h3>
            <p className="text-blue-800 leading-relaxed">{analysis.summary}</p>
            <p className="text-xs text-blue-600 mt-3 flex items-center">
              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
              {new Date(analysis.created_at).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Ticket Analyses */}
      <div className="space-y-4">
        <h3 className="font-bold text-slate-900 text-lg flex items-center">
          <svg className="w-5 h-5 mr-2 text-slate-600" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
            <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
          </svg>
          Ticket Details
        </h3>
        {analysis.ticket_analyses.map((ta) => (
          <div
            key={ta.id}
            className="border-2 border-slate-200 rounded-xl p-5 hover:shadow-lg transition-all bg-white hover:border-slate-300"
          >
            <h4 className="font-bold text-slate-900 mb-3 text-lg">
              {ta.ticket.title}
            </h4>
            
            <div className="flex flex-wrap gap-2 mb-4">
              <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${getCategoryColor(ta.category)} shadow-sm`}>
                {ta.category}
              </span>
              <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold border-2 ${getPriorityColor(ta.priority)} shadow-sm`}>
                {ta.priority} priority
              </span>
            </div>

            {ta.notes && (
              <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                <p className="text-sm text-slate-700 leading-relaxed italic">{ta.notes}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
