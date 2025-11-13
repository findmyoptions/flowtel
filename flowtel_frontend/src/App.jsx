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
    <div className="min-h-screen bg-gray-50">
      <header className="bg-blue-600 text-white py-6 shadow-lg">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold">Support Ticket Analyst</h1>
          <p className="text-blue-100 mt-1">AI-powered ticket analysis</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Left column: Create and List */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Create Ticket</h2>
              <TicketForm onTicketCreated={handleTicketCreated} />
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">
                All Tickets
                {selectedTicketIds.length > 0 && (
                  <span className="text-sm font-normal text-blue-600 ml-2">
                    ({selectedTicketIds.length} selected)
                  </span>
                )}
              </h2>
              <TicketList 
                refresh={refreshTickets} 
                onSelectTickets={setSelectedTicketIds}
              />
            </div>
          </div>

          {/* Right column: Analysis */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Analysis</h2>
              <button 
                onClick={handleAnalyze}
                disabled={analyzing}
                className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed w-full"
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

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Results</h2>
              <AnalysisResults refresh={refreshAnalysis} />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
