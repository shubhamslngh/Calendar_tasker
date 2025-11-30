import { FilterPanel } from './components/filters/FilterPanel'
import { MonthView } from './components/calendar/MonthView'

function App() {
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-100 via-slate-200 to-slate-100 p-4 text-slate-900 sm:p-6">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 rounded-3xl border border-white/60 bg-white/90 p-4 shadow-2xl backdrop-blur md:flex-row md:p-0">
        <aside className="rounded-3xl border border-white/70 bg-white/80 p-4 shadow md:w-[300px] md:rounded-none md:border-r md:border-white/70 md:bg-transparent md:shadow-none md:p-6">
          <FilterPanel />
        </aside>
        <main className="flex-1 overflow-auto rounded-3xl bg-white/80 p-4 md:rounded-none md:bg-transparent md:p-6">
          <MonthView />
        </main>
      </div>
    </div>
  )
}

export default App
