import { useEffect, useRef } from 'react'
import StatusBadge from './StatusBadge'

export default function StationPopover({ station, clients, x, y, onClose, onAddClient, onEditClient }) {
  const ref = useRef()

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) onClose()
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [onClose])

  // Position the popover so it stays in viewport
  const popoverStyle = {
    left: Math.min(x + 12, window.innerWidth - 360),
    top: Math.max(y - 20, 8),
  }

  return (
    <div
      ref={ref}
      className="station-popover"
      style={popoverStyle}
      onClick={e => e.stopPropagation()}
    >
      <div className="px-4 pt-4 pb-2 border-b border-teal-border flex items-center justify-between sticky top-0 bg-white rounded-t-xl">
        <div>
          <h3 className="font-display font-semibold text-teal-dark text-base">{station.name}</h3>
          <p className="text-xs text-gray-400">{clients.length} client{clients.length !== 1 ? 's' : ''} · {station.zone}</p>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 ml-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <ul className="divide-y divide-gray-50">
        {clients.map(c => {
          const days = Array.isArray(c.days_available) ? c.days_available : (c.daysAvailable || [])
          const type = c.type || 'solo'
          return (
            <li
              key={c.id}
              className="px-4 py-3 hover:bg-teal-light cursor-pointer transition-colors"
              onClick={() => onEditClient(c)}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-teal-dark truncate">{c.name}</span>
                    {c.age && <span className="text-xs text-gray-400">{c.age}</span>}
                  </div>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-xs text-gray-400 capitalize">{type}</span>
                    {days.length > 0 && (
                      <span className="text-xs text-gray-400">{days.join(', ')}</span>
                    )}
                  </div>
                </div>
                <StatusBadge status={c.status} />
              </div>
            </li>
          )
        })}
      </ul>

      <div className="p-3 border-t border-teal-border">
        <button
          onClick={() => onAddClient(station)}
          className="w-full py-2 px-3 text-sm font-medium text-teal border border-teal-border rounded-lg hover:bg-teal-light transition-colors"
        >
          + Add client at {station.name}
        </button>
      </div>
    </div>
  )
}
