import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import EmptyState from '@/components/ui/EmptyState'
import { searchAll } from '@/lib/api'
import type { Driver, Constructor, Circuit, RaceWithRelations } from '@/lib/types'
import { getFlag } from '@/lib/constants'

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const [input, setInput] = useState(query)
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [constructors, setConstructors] = useState<Constructor[]>([])
  const [circuits, setCircuits] = useState<Circuit[]>([])
  const [races, setRaces] = useState<RaceWithRelations[]>([])
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    if (query) {
      setInput(query)
      handleSearch(query)
    }
  }, [query])

  async function handleSearch(term: string) {
    if (!term.trim()) return
    setSearched(true)
    try {
      const results = await searchAll(term)
      setDrivers(results.drivers)
      setConstructors(results.constructors)
      setCircuits(results.circuits)
      setRaces(results.races)
    } catch (err) {
      console.error(err)
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (input.trim()) {
      setSearchParams({ q: input.trim() })
    }
  }

  const hasResults = drivers.length > 0 || constructors.length > 0 || circuits.length > 0 || races.length > 0

  return (
    <div>
      {/* Search Hero */}
      <div className="relative h-56 md:h-64 image-placeholder flex items-end">
        <div className="absolute inset-0 hero-gradient" />
        <div className="relative z-10 w-full max-w-3xl mx-auto px-4 pb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="text-xs text-f1-red font-semibold uppercase tracking-[0.15em] mb-2 text-center">Search</p>
            <form onSubmit={onSubmit}>
              <div className="relative">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Search drivers, teams, circuits, races..."
                  className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/10 border border-white/20 text-white text-lg placeholder-gray-600 focus:outline-none focus:border-f1-red/50 backdrop-blur-sm"
                />
              </div>
            </form>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!searched && !query && (
          <div className="text-center py-16">
            <p className="text-gray-600 text-lg">Search the GridFormula database</p>
            <p className="text-gray-700 text-sm mt-2">Find drivers, teams, circuits, and races</p>
          </div>
        )}

        {searched && !hasResults && (
          <EmptyState title="No results found" description={`No matches for "${query}". Try a different search term.`} />
        )}

        <div className="space-y-10">
          {drivers.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs text-f1-red font-semibold uppercase tracking-[0.15em]">Drivers</span>
                <span className="text-xs text-gray-600">({drivers.length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {drivers.map(d => (
                  <Link key={d.id} to={`/drivers/${d.id}`}>
                    <motion.div whileHover={{ x: 4 }} className="glass rounded-xl p-4 hover:bg-white/[0.06] transition-colors">
                      <p className="font-semibold">{d.first_name} {d.last_name}</p>
                      <p className="text-sm text-gray-500">{d.nationality ? `${getFlag(d.nationality)} ${d.nationality}` : ''}</p>
                    </motion.div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {constructors.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs text-f1-red font-semibold uppercase tracking-[0.15em]">Teams</span>
                <span className="text-xs text-gray-600">({constructors.length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {constructors.map(c => (
                  <Link key={c.id} to={`/teams/${c.id}`}>
                    <motion.div whileHover={{ x: 4 }} className="glass rounded-xl p-4 hover:bg-white/[0.06] transition-colors">
                      <p className="font-semibold">{c.name}</p>
                      <p className="text-sm text-gray-500">{c.nationality ? `${getFlag(c.nationality)} ${c.nationality}` : ''}</p>
                    </motion.div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {circuits.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs text-f1-red font-semibold uppercase tracking-[0.15em]">Circuits</span>
                <span className="text-xs text-gray-600">({circuits.length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {circuits.map(c => (
                  <Link key={c.id} to={`/circuits/${c.id}`}>
                    <motion.div whileHover={{ x: 4 }} className="glass rounded-xl p-4 hover:bg-white/[0.06] transition-colors">
                      <p className="font-semibold">{c.name}</p>
                      <p className="text-sm text-gray-500">{c.location}, {c.country}</p>
                    </motion.div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {races.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs text-f1-red font-semibold uppercase tracking-[0.15em]">Races</span>
                <span className="text-xs text-gray-600">({races.length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {races.map(r => (
                  <Link key={r.id} to={`/races/${r.id}`}>
                    <motion.div whileHover={{ x: 4 }} className="glass rounded-xl p-4 hover:bg-white/[0.06] transition-colors">
                      <p className="font-semibold">{r.name}</p>
                      <p className="text-sm text-gray-500">{r.circuit?.name}</p>
                    </motion.div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
