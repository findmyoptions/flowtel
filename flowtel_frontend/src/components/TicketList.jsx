import { useState, useEffect } from 'react'

export default function TicketList({ refresh, onSelectTickets }) {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedIds, setSelectedIds] = useState([])

  const fetchTickets = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/tickets/')
      if (response.ok) {
        const data = await response.json()
        setTickets(data)
      }
    } catch (error) {
      console.error('Error fetching tickets:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTickets()
  }, [refresh])

  const toggleSelect = (id) => {
    const newSelected = selectedIds.includes(id)
      ? selectedIds.filter(sid => sid !== id)
      : [...selectedIds, id]
    setSelectedIds(newSelected)
    if (onSelectTickets) onSelectTickets(newSelected)
  }

  if (loading) {
    return <div className="text-slate-500 text-center py-4">Loading tickets...</div>
  }

  if (tickets.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200">
        No tickets yet. Create one above!
      </div>
    )
  }

  return (
    <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
      {tickets.map((ticket) => (
        <div
          key={ticket.id}
          className={`border-2 rounded-xl p-4 cursor-pointer transition-all hover:shadow-md ${
            selectedIds.includes(ticket.id)
              ? 'border-blue-500 bg-blue-50 shadow-sm'
              : 'border-slate-200 hover:border-slate-300 bg-white'
          }`}
          onClick={() => toggleSelect(ticket.id)}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-semibold text-slate-900 text-lg">{ticket.title}</h3>
              <p className="text-sm text-slate-600 mt-2 line-clamp-2">
                {ticket.description}
              </p>
              <p className="text-xs text-slate-400 mt-3 flex items-center">
                <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                {new Date(ticket.created_at).toLocaleString()}
              </p>
            </div>
            <input
              type="checkbox"
              checked={selectedIds.includes(ticket.id)}
              onChange={() => {}}
              className="ml-4 h-5 w-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      ))}
    </div>
  )
}
