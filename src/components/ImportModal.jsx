import { useState, useRef } from 'react'
import Papa from 'papaparse'
import { UNIQUE_MRT_STATIONS } from '../data/mrtStations'

const TEMPLATE_HEADERS = 'Name,Age,Type,MRT Station,Days Available,Status,Phone,Condition,Notes'
const TEMPLATE_EXAMPLE = 'Jane Tan,52,Solo,Bishan,"Mon,Wed,Fri",Confirmed,+65 9123 4567,Knee pain,Prefers morning sessions'

function downloadTemplate() {
  const csv = TEMPLATE_HEADERS + '\n' + TEMPLATE_EXAMPLE
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'ie-clients-template.csv'
  a.click()
  URL.revokeObjectURL(url)
}

function parseRows(rows) {
  return rows.map((row, i) => {
    const station = UNIQUE_MRT_STATIONS.find(
      s => s.name.toLowerCase() === (row['MRT Station'] || '').toLowerCase()
    )
    const daysRaw = row['Days Available'] || ''
    const days = daysRaw ? daysRaw.split(',').map(d => d.trim()).filter(Boolean) : []
    const valid = Boolean(row['Name'] && row['MRT Station'] && station)
    return {
      _row: i + 2,
      _valid: valid,
      _reason: !row['Name'] ? 'Missing Name' : !row['MRT Station'] ? 'Missing MRT Station' : !station ? 'Unknown station' : '',
      name: (row['Name'] || '').trim(),
      age: row['Age'] ? Number(row['Age']) : null,
      type: (row['Type'] || 'solo').toLowerCase(),
      mrt_station: station ? station.name : (row['MRT Station'] || '').trim(),
      town: station ? station.town : '',
      zone: station ? station.zone : '',
      days_available: days,
      status: (row['Status'] || 'lead').toLowerCase(),
      phone: (row['Phone'] || '').trim(),
      condition: (row['Condition'] || '').trim(),
      notes: (row['Notes'] || '').trim(),
      assigned_trainer: 'Davin',
    }
  })
}

export default function ImportModal({ onClose, onImport }) {
  const [dragging, setDragging] = useState(false)
  const [preview, setPreview] = useState(null) // parsed rows
  const [importing, setImporting] = useState(false)
  const [result, setResult] = useState(null)
  const fileInput = useRef()

  function handleFile(file) {
    if (!file || !file.name.endsWith('.csv')) return
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: ({ data }) => {
        setPreview(parseRows(data))
      },
    })
  }

  function onDrop(e) {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  async function confirmImport() {
    if (!preview) return
    const valid = preview.filter(r => r._valid)
    setImporting(true)
    try {
      const clean = valid.map(({ _row, _valid, _reason, ...rest }) => rest)
      await onImport(clean)
      setResult({ imported: valid.length, skipped: preview.length - valid.length })
    } catch (err) {
      setResult({ error: err.message })
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-teal-border w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-teal-border flex-shrink-0">
          <h2 className="font-display font-semibold text-teal-dark text-xl">Import Clients from CSV</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {result ? (
            <div className="text-center py-8">
              {result.error ? (
                <div className="text-red-500">
                  <p className="font-semibold mb-2">Import failed</p>
                  <p className="text-sm">{result.error}</p>
                </div>
              ) : (
                <div>
                  <div className="w-14 h-14 rounded-full bg-teal/10 flex items-center justify-center mx-auto mb-4">
                    <svg className="w-7 h-7 text-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="font-semibold text-teal-dark text-lg mb-1">Import complete</p>
                  <p className="text-gray-500 text-sm">
                    {result.imported} client{result.imported !== 1 ? 's' : ''} imported
                    {result.skipped > 0 ? `, ${result.skipped} row${result.skipped !== 1 ? 's' : ''} skipped` : ''}.
                  </p>
                  <button onClick={onClose} className="mt-5 px-6 py-2.5 bg-teal text-white text-sm font-medium rounded-lg hover:bg-teal/90 transition-colors">
                    Done
                  </button>
                </div>
              )}
            </div>
          ) : !preview ? (
            <>
              {/* Drop zone */}
              <div
                onDragOver={e => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                onClick={() => fileInput.current.click()}
                className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
                  dragging ? 'border-teal bg-teal-light' : 'border-teal-border hover:border-teal hover:bg-teal-light'
                }`}
              >
                <svg className="w-10 h-10 text-teal mx-auto mb-3 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v8" />
                </svg>
                <p className="text-sm font-medium text-teal-dark">Drop your CSV here or <span className="text-teal underline">browse</span></p>
                <p className="text-xs text-gray-400 mt-1">Supported columns: Name, Age, Type, MRT Station, Days Available, Status, Notes</p>
                <input ref={fileInput} type="file" accept=".csv" className="hidden" onChange={e => handleFile(e.target.files[0])} />
              </div>

              <div className="mt-4 text-center">
                <button onClick={downloadTemplate} className="text-sm text-teal underline hover:opacity-70">
                  Download template CSV
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Preview table */}
              <p className="text-sm text-gray-500 mb-3">
                Preview: <span className="font-medium text-teal-dark">{preview.filter(r => r._valid).length} valid</span>
                {preview.filter(r => !r._valid).length > 0 && (
                  <>, <span className="text-red-500 font-medium">{preview.filter(r => !r._valid).length} invalid</span> (will be skipped)</>
                )}
              </p>
              <div className="overflow-auto rounded-xl border border-teal-border">
                <table className="min-w-0 w-full text-sm">
                  <thead>
                    <tr>
                      <th className="text-left px-3 py-2 bg-teal-light text-xs font-semibold text-gray-500 uppercase tracking-wide">#</th>
                      <th className="text-left px-3 py-2 bg-teal-light text-xs font-semibold text-gray-500 uppercase tracking-wide">Name</th>
                      <th className="text-left px-3 py-2 bg-teal-light text-xs font-semibold text-gray-500 uppercase tracking-wide">Age</th>
                      <th className="text-left px-3 py-2 bg-teal-light text-xs font-semibold text-gray-500 uppercase tracking-wide">Station</th>
                      <th className="text-left px-3 py-2 bg-teal-light text-xs font-semibold text-gray-500 uppercase tracking-wide">Zone</th>
                      <th className="text-left px-3 py-2 bg-teal-light text-xs font-semibold text-gray-500 uppercase tracking-wide">Days</th>
                      <th className="text-left px-3 py-2 bg-teal-light text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((r, i) => (
                      <tr key={i} className={r._valid ? '' : 'bg-red-50'}>
                        <td className={`px-3 py-2 text-xs ${r._valid ? 'text-gray-400' : 'text-red-400 font-medium'}`}>{r._row}</td>
                        <td className="px-3 py-2">{r.name || <span className="text-red-400 italic">missing</span>}</td>
                        <td className="px-3 py-2 text-gray-500">{r.age || '—'}</td>
                        <td className="px-3 py-2">
                          {r.mrt_station || <span className="text-red-400 italic">missing</span>}
                          {!r._valid && r._reason && (
                            <span className="ml-2 text-xs text-red-400">({r._reason})</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-gray-500 text-xs">{r.zone || '—'}</td>
                        <td className="px-3 py-2 text-gray-500 text-xs">{r.days_available.join(', ') || '—'}</td>
                        <td className="px-3 py-2 capitalize text-gray-500 text-xs">{r.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {!result && (
          <div className="px-6 py-4 border-t border-teal-border flex gap-3 flex-shrink-0">
            <button
              onClick={() => preview ? setPreview(null) : onClose()}
              className="flex-1 py-2.5 border border-teal-border text-sm font-medium rounded-lg hover:bg-teal-light transition-colors"
            >
              {preview ? 'Back' : 'Cancel'}
            </button>
            {preview && (
              <button
                onClick={confirmImport}
                disabled={importing || preview.filter(r => r._valid).length === 0}
                className="flex-1 py-2.5 bg-teal text-white text-sm font-medium rounded-lg hover:bg-teal/90 transition-colors disabled:opacity-60"
              >
                {importing ? 'Importing…' : `Import ${preview.filter(r => r._valid).length} clients`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
