import { useEffect, useState } from 'react'
import { UNIQUE_MRT_STATIONS, DAYS } from '../data/mrtStations'

const DEFAULT_FORM = {
  name: '',
  age: '',
  phone: '',
  type: 'solo',
  mrt_station: '',
  town: '',
  zone: '',
  days_available: [],
  preferred_time: '',
  status: 'lead',
  condition: '',
  notes: '',
  assigned_trainer: 'Davin',
}

function stationSearch(query) {
  if (!query) return UNIQUE_MRT_STATIONS.slice(0, 20)
  const q = query.toLowerCase()
  return UNIQUE_MRT_STATIONS.filter(s => s.name.toLowerCase().includes(q)).slice(0, 20)
}

export default function ClientDrawer({ open, client, prefillStation, onSave, onClose }) {
  const [form, setForm] = useState(DEFAULT_FORM)
  const [stationQuery, setStationQuery] = useState('')
  const [stationOpen, setStationOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      if (client) {
        setForm({
          name: client.name || '',
          age: client.age || '',
          phone: client.phone || '',
          type: client.type || 'solo',
          mrt_station: client.mrt_station || client.mrtStation || '',
          town: client.town || '',
          zone: client.zone || '',
          days_available: Array.isArray(client.days_available) ? client.days_available : (client.daysAvailable || []),
          preferred_time: client.preferred_time || client.preferredTime || '',
          status: client.status || 'lead',
          condition: client.condition || '',
          notes: client.notes || '',
          assigned_trainer: client.assigned_trainer || client.assignedTrainer || 'Davin',
        })
        setStationQuery(client.mrt_station || client.mrtStation || '')
      } else {
        setForm({ ...DEFAULT_FORM })
        if (prefillStation) {
          setForm(f => ({
            ...f,
            mrt_station: prefillStation.name,
            town: prefillStation.town || '',
            zone: prefillStation.zone || '',
          }))
          setStationQuery(prefillStation.name)
        } else {
          setStationQuery('')
        }
      }
      setError('')
    }
  }, [open, client, prefillStation])

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }))
  }

  function selectStation(station) {
    setForm(f => ({
      ...f,
      mrt_station: station.name,
      town: station.town,
      zone: station.zone,
    }))
    setStationQuery(station.name)
    setStationOpen(false)
  }

  function toggleDay(day) {
    setForm(f => ({
      ...f,
      days_available: f.days_available.includes(day)
        ? f.days_available.filter(d => d !== day)
        : [...f.days_available, day],
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) { setError('Name is required.'); return }
    if (!form.mrt_station) { setError('MRT Station is required.'); return }
    setSaving(true)
    setError('')
    try {
      await onSave({ ...form, age: form.age ? Number(form.age) : null })
    } catch (err) {
      setError(err.message || 'Failed to save client.')
    } finally {
      setSaving(false)
    }
  }

  const stationResults = stationSearch(stationQuery)

  return (
    <>
      {open && <div className="drawer-overlay" onClick={onClose} />}
      <div className={`drawer ${open ? 'open' : ''}`}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-teal-border flex-shrink-0">
          <h2 className="font-display font-semibold text-teal-dark text-lg">
            {client ? 'Edit Client' : 'Add Client'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {/* Name */}
            <Field label="Name" required>
              <input
                type="text"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                placeholder="Full name"
                className="input"
              />
            </Field>

            {/* Age + Phone */}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Age">
                <input
                  type="number"
                  value={form.age}
                  onChange={e => set('age', e.target.value)}
                  placeholder="e.g. 52"
                  className="input"
                  min={1}
                  max={120}
                />
              </Field>
              <Field label="Phone">
                <input
                  type="text"
                  value={form.phone}
                  onChange={e => set('phone', e.target.value)}
                  placeholder="+65 9123 4567"
                  className="input"
                />
              </Field>
            </div>

            {/* Type */}
            <Field label="Type">
              <div className="flex rounded-lg border border-teal-border overflow-hidden">
                {['solo', 'couple'].map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => set('type', t)}
                    className={`flex-1 py-2 text-sm font-medium capitalize transition-colors ${
                      form.type === t ? 'bg-teal text-white' : 'bg-white text-gray-500 hover:bg-teal-light'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </Field>

            {/* MRT Station */}
            <Field label="Nearest MRT Station" required>
              <div className="relative">
                <input
                  type="text"
                  value={stationQuery}
                  onChange={e => { setStationQuery(e.target.value); setStationOpen(true) }}
                  onFocus={() => setStationOpen(true)}
                  placeholder="Search station…"
                  className="input"
                  autoComplete="off"
                />
                {stationOpen && stationResults.length > 0 && (
                  <ul className="absolute z-50 left-0 right-0 top-full mt-1 bg-white border border-teal-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                    {stationResults.map(s => (
                      <li
                        key={s.id}
                        onMouseDown={() => selectStation(s)}
                        className="px-3 py-2 text-sm hover:bg-teal-light cursor-pointer flex items-center justify-between"
                      >
                        <span>{s.name}</span>
                        <span className="text-xs text-gray-400">{s.zone}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Field>

            {/* Town / Zone (auto) */}
            {(form.town || form.zone) && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="Town">
                  <input type="text" value={form.town} readOnly className="input bg-gray-50 text-gray-500 cursor-default" />
                </Field>
                <Field label="Zone">
                  <input type="text" value={form.zone} readOnly className="input bg-gray-50 text-gray-500 cursor-default" />
                </Field>
              </div>
            )}

            {/* Days Available */}
            <Field label="Days Available">
              <div className="flex flex-wrap gap-2">
                {DAYS.map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDay(d)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      form.days_available.includes(d)
                        ? 'bg-teal text-white'
                        : 'bg-teal-light border border-teal-border text-gray-500 hover:border-teal'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </Field>

            {/* Preferred time */}
            <Field label="Preferred Time">
              <input
                type="text"
                value={form.preferred_time}
                onChange={e => set('preferred_time', e.target.value)}
                placeholder="e.g. Morning, 9am–12pm"
                className="input"
              />
            </Field>

            {/* Status */}
            <Field label="Status">
              <div className="flex rounded-lg border border-teal-border overflow-hidden">
                {['lead', 'confirmed', 'inactive'].map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => set('status', s)}
                    className={`flex-1 py-2 text-sm font-medium capitalize transition-colors ${
                      form.status === s ? 'bg-teal text-white' : 'bg-white text-gray-500 hover:bg-teal-light'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </Field>

            {/* Condition */}
            <Field label="Condition">
              <input
                type="text"
                value={form.condition}
                onChange={e => set('condition', e.target.value)}
                placeholder="e.g. sarcopenia, knee pain"
                className="input"
              />
            </Field>

            {/* Notes */}
            <Field label="Notes">
              <textarea
                value={form.notes}
                onChange={e => set('notes', e.target.value)}
                placeholder="Any additional notes…"
                rows={3}
                className="input resize-none"
              />
            </Field>

            {/* Trainer */}
            <Field label="Assigned Trainer">
              <input
                type="text"
                value={form.assigned_trainer}
                onChange={e => set('assigned_trainer', e.target.value)}
                className="input"
              />
            </Field>

            {error && <p className="text-red-500 text-sm">{error}</p>}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-teal-border flex gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-teal-border text-sm font-medium rounded-lg hover:bg-teal-light transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 bg-teal text-white text-sm font-medium rounded-lg hover:bg-teal/90 transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving…' : client ? 'Save Changes' : 'Add Client'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  )
}
