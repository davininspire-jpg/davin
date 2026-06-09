import { useState, useMemo } from 'react'
import StatusBadge from './StatusBadge'
import { ZONES } from '../data/mrtStations'

const COLS = [
  { key: 'name', label: 'Name' },
  { key: 'age', label: 'Age' },
  { key: 'type', label: 'Type' },
  { key: 'mrt_station', label: 'MRT Station' },
  { key: 'zone', label: 'Zone' },
  { key: 'days_available', label: 'Days' },
  { key: 'status', label: 'Status' },
  { key: 'notes', label: 'Notes' },
  { key: '_actions', label: '' },
]

export default function TableView({ clients, onEditClient, onDeleteClient }) {
  const [sort, setSort] = useState({ key: 'name', dir: 1 })
  const [search, setSearch] = useState('')
  const [zoneFilter, setZoneFilter] = useState('all')
  const [expandedNotes, setExpandedNotes] = useState(null)

  const sorted = useMemo(() => {
    let data = [...clients]
    if (search) {
      const q = search.toLowerCase()
      data = data.filter(c => (c.name || '').toLowerCase().includes(q))
    }
    if (zoneFilter !== 'all') {
      data = data.filter(c => (c.zone || '').toLowerCase() === zoneFilter.toLowerCase())
    }
    data.sort((a, b) => {
      let av = a[sort.key] ?? ''
      let bv = b[sort.key] ?? ''
      if (Array.isArray(av)) av = av.join(',')
      if (Array.isArray(bv)) bv = bv.join(',')
      return String(av).localeCompare(String(bv)) * sort.dir
    })
    return data
  }, [clients, sort, search, zoneFilter])

  function toggleSort(key) {
    setSort(prev => ({ key, dir: prev.key === key ? -prev.dir : 1 }))
  }

  function SortIcon({ col }) {
    if (sort.key !== col) return <span className="opacity-30 ml-1">↕</span>
    return <span className="ml-1 text-teal">{sort.dir === 1 ? '↑' : '↓'}</span>
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Table toolbar */}
      <div className="flex items-center gap-3 px-4 py-2.5 border-b border-teal-border bg-white">
        <div className="relative">
          <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by name…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 pr-3 py-1.5 border border-teal-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/30 w-48"
          />
        </div>
        <select
          value={zoneFilter}
          onChange={e => setZoneFilter(e.target.value)}
          className="border border-teal-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal/30 bg-white"
        >
          <option value="all">All Zones</option>
          {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
        </select>
      </div>

      <div className="table-container">
        {sorted.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
            {clients.length === 0
              ? 'No clients yet. Add your first client or import a CSV.'
              : 'No clients match this filter. Clear filters to see all.'}
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                {COLS.map(col => (
                  <th
                    key={col.key}
                    onClick={() => col.key !== '_actions' && toggleSort(col.key)}
                    className={col.key === '_actions' ? 'cursor-default' : ''}
                  >
                    {col.label}
                    {col.key !== '_actions' && col.key !== 'days_available' && <SortIcon col={col.key} />}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map(c => {
                const days = Array.isArray(c.days_available) ? c.days_available : (c.daysAvailable || [])
                const station = c.mrt_station || c.mrtStation || '—'
                return (
                  <tr
                    key={c.id}
                    className="cursor-pointer"
                    onClick={() => onEditClient(c)}
                  >
                    <td className="font-medium text-teal-dark">{c.name}</td>
                    <td className="text-gray-500">{c.age || '—'}</td>
                    <td className="capitalize text-gray-600">{c.type || 'solo'}</td>
                    <td>{station}</td>
                    <td>
                      {c.zone ? (
                        <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{c.zone}</span>
                      ) : '—'}
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-0.5">
                        {days.map(d => <span key={d} className="day-tag">{d}</span>)}
                      </div>
                    </td>
                    <td><StatusBadge status={c.status} /></td>
                    <td
                      className="max-w-xs"
                      onClick={e => { e.stopPropagation(); setExpandedNotes(expandedNotes === c.id ? null : c.id) }}
                    >
                      <span className={`text-gray-500 text-sm ${expandedNotes === c.id ? '' : 'line-clamp-1'}`}>
                        {c.notes || '—'}
                      </span>
                    </td>
                    <td onClick={e => e.stopPropagation()}>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onEditClient(c)}
                          className="text-gray-400 hover:text-teal transition-colors p-1"
                          title="Edit"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => { if (confirm(`Delete ${c.name}?`)) onDeleteClient(c.id) }}
                          className="text-gray-400 hover:text-red-500 transition-colors p-1"
                          title="Delete"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
