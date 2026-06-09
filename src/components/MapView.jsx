import { useEffect, useRef, useState, useMemo } from 'react'
import mapboxgl from 'mapbox-gl'
import { UNIQUE_MRT_STATIONS } from '../data/mrtStations'
import StationPopover from './StationPopover'

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || ''

const SINGAPORE_BOUNDS = [[103.57, 1.16], [104.05, 1.48]]
const SINGAPORE_CENTER = [103.8198, 1.3521]

const STATUS_COLORS = {
  confirmed: '#0e745f',
  lead: '#f59e0b',
  inactive: '#9ca3af',
}

export default function MapView({ clients, onAddClient, onEditClient }) {
  const mapContainer = useRef(null)
  const map = useRef(null)
  const markersRef = useRef([])
  const [popover, setPopover] = useState(null) // { station, screenX, screenY, clients }
  const [mapReady, setMapReady] = useState(false)

  // Group clients by station
  const clientsByStation = useMemo(() => {
    const groups = {}
    clients.forEach(c => {
      const key = c.mrt_station || c.mrtStation || ''
      if (!key) return
      if (!groups[key]) groups[key] = []
      groups[key].push(c)
    })
    return groups
  }, [clients])

  // Init map
  useEffect(() => {
    if (map.current) return
    if (!mapboxgl.accessToken) {
      setMapReady(true) // show placeholder
      return
    }
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: SINGAPORE_CENTER,
      zoom: 11,
      maxBounds: [[103.3, 1.0], [104.3, 1.6]],
    })

    map.current.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'bottom-right')

    map.current.on('load', () => {
      // MRT station reference dots
      const geojson = {
        type: 'FeatureCollection',
        features: UNIQUE_MRT_STATIONS.map(s => ({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [s.lng, s.lat] },
          properties: { name: s.name },
        })),
      }

      map.current.addSource('mrt-stations', { type: 'geojson', data: geojson })
      map.current.addLayer({
        id: 'mrt-dots',
        type: 'circle',
        source: 'mrt-stations',
        minzoom: 11,
        paint: {
          'circle-radius': 4,
          'circle-color': '#9ca3af',
          'circle-stroke-width': 1.5,
          'circle-stroke-color': '#fff',
        },
      })
      map.current.addLayer({
        id: 'mrt-labels',
        type: 'symbol',
        source: 'mrt-stations',
        minzoom: 12,
        layout: {
          'text-field': ['get', 'name'],
          'text-size': 10,
          'text-offset': [0, 1.2],
          'text-anchor': 'top',
          'text-font': ['DIN Offc Pro Regular', 'Arial Unicode MS Regular'],
        },
        paint: {
          'text-color': '#6b7280',
          'text-halo-color': '#fff',
          'text-halo-width': 1.5,
        },
      })

      setMapReady(true)
    })

    map.current.on('click', () => setPopover(null))

    return () => {
      if (map.current) { map.current.remove(); map.current = null }
    }
  }, [])

  // Render client markers
  useEffect(() => {
    if (!map.current || !mapReady || !mapboxgl.accessToken) return

    // Clear existing markers
    markersRef.current.forEach(m => m.remove())
    markersRef.current = []

    // Group by station and place markers
    Object.entries(clientsByStation).forEach(([stationName, stationClients]) => {
      const station = UNIQUE_MRT_STATIONS.find(s => s.name === stationName)
      if (!station) return

      const el = document.createElement('div')
      if (stationClients.length > 1) {
        el.className = 'cluster-marker'
        el.textContent = stationClients.length
      } else {
        const c = stationClients[0]
        const status = c.status || 'lead'
        el.className = `client-pin pin-${status}`
      }

      el.addEventListener('click', (e) => {
        e.stopPropagation()
        const rect = mapContainer.current.getBoundingClientRect()
        const point = map.current.project([station.lng, station.lat])
        setPopover({
          station,
          x: point.x,
          y: point.y,
          clients: stationClients,
        })
      })

      const marker = new mapboxgl.Marker({ element: el, anchor: 'center' })
        .setLngLat([station.lng, station.lat])
        .addTo(map.current)

      markersRef.current.push(marker)
    })
  }, [clientsByStation, mapReady])

  function fitSingapore() {
    if (!map.current) return
    map.current.fitBounds(SINGAPORE_BOUNDS, { padding: 40, duration: 800 })
  }

  const hasToken = Boolean(import.meta.env.VITE_MAPBOX_TOKEN)

  return (
    <div className="relative flex-1 h-full" style={{ height: '100%' }}>
      <div ref={mapContainer} className="absolute inset-0" />

      {/* No Mapbox token placeholder */}
      {!hasToken && (
        <div className="absolute inset-0 bg-teal-light flex items-center justify-center">
          <div className="text-center max-w-sm p-8 bg-white rounded-2xl shadow-lg border border-teal-border">
            <div className="w-14 h-14 rounded-full bg-teal/10 flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 16l4.553-2.276A1 1 0 0021 19.382V8.618a1 1 0 00-.553-.894L15 5m0 13V5m0 0L9 7" />
              </svg>
            </div>
            <h3 className="font-display font-semibold text-teal-dark text-xl mb-2">Map not configured</h3>
            <p className="text-gray-500 text-sm leading-relaxed mb-4">
              Add your Mapbox public token to <code className="bg-gray-100 px-1 py-0.5 rounded text-xs">.env</code> to enable the map.
            </p>
            <code className="block text-xs bg-gray-100 rounded-lg p-3 text-left text-gray-700">
              VITE_MAPBOX_TOKEN=pk.eyJ1...
            </code>
          </div>
        </div>
      )}

      {/* Empty state overlay */}
      {hasToken && clients.length === 0 && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl px-8 py-6 shadow-lg border border-teal-border text-center max-w-xs pointer-events-auto">
            <p className="text-gray-500 text-sm">No clients yet.</p>
            <button
              onClick={() => onAddClient()}
              className="mt-3 px-4 py-2 bg-teal text-white text-sm font-medium rounded-lg hover:bg-teal/90 transition-colors"
            >
              Add your first client
            </button>
          </div>
        </div>
      )}

      {/* Fit Singapore button */}
      {hasToken && (
        <button
          onClick={fitSingapore}
          className="absolute bottom-24 right-3 bg-white border border-teal-border rounded-lg px-3 py-2 text-xs font-medium text-teal-dark shadow-sm hover:bg-teal-light transition-colors z-10"
        >
          Fit Singapore
        </button>
      )}

      {/* Station popover */}
      {popover && (
        <StationPopover
          station={popover.station}
          clients={popover.clients}
          x={popover.x}
          y={popover.y}
          onClose={() => setPopover(null)}
          onAddClient={(station) => { setPopover(null); onAddClient(station) }}
          onEditClient={(client) => { setPopover(null); onEditClient(client) }}
        />
      )}
    </div>
  )
}
