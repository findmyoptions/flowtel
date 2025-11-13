import { useState } from 'react'
import TicketForm from './components/TicketForm'
import TicketList from './components/TicketList'
import AnalysisResults from './components/AnalysisResults'

const API_URL = 'http://localhost:8000/api'

function App() {
  const [refreshTickets, setRefreshTickets] = useState(0)
  const [refreshAnalysis, setRefreshAnalysis] = useState(0)
  const [selectedTicketIds, setSelectedTicketIds] = useState([])
  const [analyzing, setAnalyzing] = useState(false)

  const handleTicketCreated = () => {
    setRefreshTickets(prev => prev + 1)
  }

  const handleDeleteAll = async () => {
    if (!confirm('Delete all tickets? This cannot be undone.')) {
      return
    }

    try {
      const response = await fetch('http://localhost:8000/api/tickets/delete-all/', {
        method: 'DELETE'
      })

      if (response.ok) {
        setRefreshTickets(prev => prev + 1)
        setSelectedTicketIds([])
      } else {
        alert('Failed to delete tickets')
      }
    } catch (error) {
      alert('Error: ' + error.message)
    }
  }

  const handleAnalyze = async () => {
    setAnalyzing(true)
    try {
      const body = selectedTicketIds.length > 0 
        ? { ticketIds: selectedTicketIds }
        : {}

      const response = await fetch('http://localhost:8000/api/analyze/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      if (response.ok) {
        setRefreshAnalysis(prev => prev + 1)
        setSelectedTicketIds([])
      } else {
        alert('Analysis failed')
      }
    } catch (error) {
      alert('Error: ' + error.message)
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-8 shadow-xl">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold">Support Ticket Analyst</h1>
          <p className="text-blue-100 mt-2 text-lg">AI-powered ticket analysis</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Left column: Create and List */}
          <div className="space-y-8">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
              <h2 className="text-2xl font-bold mb-6 text-slate-800 border-b pb-3">Create Ticket</h2>
              <TicketForm onTicketCreated={handleTicketCreated} />
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
              <div className="flex items-center justify-between mb-6 border-b pb-3">
                <h2 className="text-2xl font-bold text-slate-800">
                  All Tickets
                  {selectedTicketIds.length > 0 && (
                    <span className="text-base font-normal text-blue-600 ml-2">
                      ({selectedTicketIds.length} selected)
                    </span>
                  )}
                </h2>
                <button
                  onClick={handleDeleteAll}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 text-sm font-semibold shadow-md transition-all"
                >
                  Delete All
                </button>
              </div>
              <TicketList 
                refresh={refreshTickets} 
                onSelectTickets={setSelectedTicketIds}
              />
            </div>
          </div>

          {/* Right column: Analysis */}
          <div className="space-y-8">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
              <h2 className="text-2xl font-bold mb-6 text-slate-800 border-b pb-3">Analysis</h2>
              <button 
                onClick={handleAnalyze}
                disabled={analyzing}
                className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:from-slate-400 disabled:to-slate-500 disabled:cursor-not-allowed w-full font-semibold shadow-md transition-all"
              >
                {analyzing ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing...
                  </span>
                ) : (
                  `Analyze ${selectedTicketIds.length > 0 ? 'Selected' : 'All'} Tickets`
                )}
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
              <h2 className="text-2xl font-bold mb-6 text-slate-800 border-b pb-3">Results</h2>
              <AnalysisResults refresh={refreshAnalysis} analyzing={analyzing} />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
