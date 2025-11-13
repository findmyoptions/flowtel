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
    return <div className="text-gray-500">Loading tickets...</div>
  }

  if (tickets.length === 0) {
    return <div className="text-gray-500">No tickets yet. Create one above!</div>
  }

  return (
    <div className="space-y-3">
      {tickets.map((ticket) => (
        <div
          key={ticket.id}
          className={`border rounded-lg p-4 cursor-pointer transition-colors ${
            selectedIds.includes(ticket.id)
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 hover:border-gray-300'
          }`}
          onClick={() => toggleSelect(ticket.id)}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{ticket.title}</h3>
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                {ticket.description}
              </p>
              <p className="text-xs text-gray-400 mt-2">
                {new Date(ticket.created_at).toLocaleString()}
              </p>
            </div>
            <input
              type="checkbox"
              checked={selectedIds.includes(ticket.id)}
              onChange={() => {}}
              className="ml-3 h-5 w-5 text-blue-600 rounded"
            />
          </div>
        </div>
      ))}
    </div>
  )
}
