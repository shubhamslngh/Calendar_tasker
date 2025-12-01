import { useState } from 'react'
import { FilterPanel } from './components/filters/FilterPanel'
import { MonthView } from './components/calendar/MonthView'

function App() {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-100 via-slate-200 to-slate-100 p-4 text-slate-900 sm:p-6">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 rounded-3xl border border-white/60 bg-white/90 p-4 shadow-2xl backdrop-blur md:flex-row md:p-0">
        <aside
          className={`rounded-3xl border border-white/70 bg-white/90 p-4 shadow md:w-[300px] md:rounded-none md:border-r md:border-white/70 md:bg-transparent md:shadow-none md:p-6 ${
            mobileFiltersOpen ? 'block' : 'hidden md:block'
          }`}
        >
          <FilterPanel />
        </aside>
        <main className="flex-1 overflow-auto rounded-3xl bg-white/80 p-4 md:rounded-none md:bg-transparent md:p-6">
          <div className="mb-4 flex items-center justify-between gap-2 md:hidden">
            <button
              type="button"
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
            >
              {mobileFiltersOpen ? 'Hide Filters' : 'Show Filters'}
            </button>
          </div>
          <MonthView />
        </main>
      </div>
    </div>
  )
}

export default App
