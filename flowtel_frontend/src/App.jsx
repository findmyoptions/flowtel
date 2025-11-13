import { useState } from 'react'

const API_URL = 'http://localhost:8000/api'

function App() {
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
              <p className="text-gray-500">Ticket form will go here</p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">All Tickets</h2>
              <p className="text-gray-500">Ticket list will go here</p>
            </div>
          </div>

          {/* Right column: Analysis */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Analysis</h2>
              <button className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
                Analyze Tickets
              </button>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Results</h2>
              <p className="text-gray-500">Analysis results will go here</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
