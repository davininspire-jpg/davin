import { useState, useMemo } from 'react'
import Header from './components/Header'
import MapView from './components/MapView'
import TableView from './components/TableView'
import ClientDrawer from './components/ClientDrawer'
import ImportModal from './components/ImportModal'
import { useClients } from './hooks/useClients'
import { DAYS } from './data/mrtStations'

export default function App() {
  const [view, setView] = useState('map')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingClient, setEditingClient] = useState(null)
  const [prefillStation, setPrefillStation] = useState(null)
  const [importOpen, setImportOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState('all')
  const [dayFilter, setDayFilter] = useState('all')

  const { clients, loading, addClient, updateClient, deleteClient, importClients } = useClients()

  const filteredClients = useMemo(() => {
    return clients.filter(c => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false
      if (dayFilter !== 'all') {
        const days = Array.isArray(c.days_available) ? c.days_available : (c.daysAvailable || [])
        if (!days.includes(dayFilter)) return false
      }
      return true
    })
  }, [clients, statusFilter, dayFilter])

  function openAdd(station = null) {
    setEditingClient(null)
    setPrefillStation(station)
    setDrawerOpen(true)
  }

  function openEdit(client) {
    setEditingClient(client)
    setPrefillStation(null)
    setDrawerOpen(true)
  }

  async function handleSave(data) {
    if (editingClient) {
      await updateClient(editingClient.id, data)
    } else {
      await addClient(data)
    }
    setDrawerOpen(false)
    setEditingClient(null)
  }

  return (
    <div className="flex flex-col h-screen bg-teal-light overflow-hidden">
      <Header
        view={view}
        onViewChange={setView}
        onAddClient={() => openAdd()}
        onImport={() => setImportOpen(true)}
      />

      {/* Filter bar */}
      <div className="flex items-center gap-3 px-4 py-2 bg-white border-b border-teal-border text-sm">
        <span className="text-gray-500 font-medium text-xs uppercase tracking-wide">Filter:</span>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="border border-teal-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal/30 bg-white"
        >
          <option value="all">All Status</option>
          <option value="confirmed">Confirmed</option>
          <option value="lead">Lead</option>
          <option value="inactive">Inactive</option>
        </select>
        <select
          value={dayFilter}
          onChange={e => setDayFilter(e.target.value)}
          className="border border-teal-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal/30 bg-white"
        >
          <option value="all">All Days</option>
          {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        {(statusFilter !== 'all' || dayFilter !== 'all') && (
          <button
            onClick={() => { setStatusFilter('all'); setDayFilter('all') }}
            className="text-xs text-teal underline hover:opacity-70"
          >
            Clear
          </button>
        )}
        <span className="ml-auto text-xs text-gray-400">{filteredClients.length} client{filteredClients.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="flex-1 overflow-hidden">
        {view === 'map' ? (
          <MapView
            clients={filteredClients}
            onAddClient={openAdd}
            onEditClient={openEdit}
          />
        ) : (
          <TableView
            clients={filteredClients}
            onEditClient={openEdit}
            onDeleteClient={deleteClient}
          />
        )}
      </div>

      <ClientDrawer
        open={drawerOpen}
        client={editingClient}
        prefillStation={prefillStation}
        onSave={handleSave}
        onClose={() => { setDrawerOpen(false); setEditingClient(null) }}
      />

      {importOpen && (
        <ImportModal
          onClose={() => setImportOpen(false)}
          onImport={importClients}
        />
      )}
    </div>
  )
}
