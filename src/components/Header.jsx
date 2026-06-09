export default function Header({ view, onViewChange, onAddClient, onImport }) {
  return (
    <header className="flex items-center px-5 py-3 bg-white border-b border-teal-border shadow-sm z-20 flex-shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-3 flex-1">
        <div className="w-9 h-9 rounded-full bg-teal flex items-center justify-center flex-shrink-0">
          <span className="text-white font-display font-bold text-sm leading-none">IE</span>
        </div>
        <span className="font-display font-semibold text-teal-dark text-lg leading-none hidden sm:block">
          Informed Exercise
        </span>
      </div>

      {/* Toggle */}
      <div className="flex items-center bg-teal-light border border-teal-border rounded-full p-1 gap-1">
        <button
          onClick={() => onViewChange('map')}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
            view === 'map'
              ? 'bg-teal text-white shadow-sm'
              : 'text-gray-500 hover:text-teal-dark'
          }`}
        >
          Map
        </button>
        <button
          onClick={() => onViewChange('table')}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
            view === 'table'
              ? 'bg-teal text-white shadow-sm'
              : 'text-gray-500 hover:text-teal-dark'
          }`}
        >
          Table
        </button>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 flex-1 justify-end">
        <button
          onClick={onImport}
          className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-teal border border-teal-border rounded-lg hover:bg-teal-light transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3 3m0 0l-3-3m3 3V8" />
          </svg>
          <span className="hidden sm:inline">Import CSV</span>
        </button>
        <button
          onClick={onAddClient}
          className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-teal rounded-lg hover:bg-teal/90 transition-colors shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Client
        </button>
      </div>
    </header>
  )
}
