import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import SectionHeader from '@/components/ui/SectionHeader'
import { PageSkeleton } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import { getRaces, getSeasons, getUpcomingRaces } from '@/lib/api'
import type { RaceWithRelations, Season } from '@/lib/types'
import { formatDateShort } from '@/lib/utils'

export default function Races() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [races, setRaces] = useState<RaceWithRelations[]>([])
  const [seasons, setSeasons] = useState<Season[]>([])
  const [upcoming, setUpcoming] = useState<RaceWithRelations[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const selectedSeason = searchParams.get('season')

  useEffect(() => {
    async function load() {
      try {
        const [s, u] = await Promise.all([getSeasons(), getUpcomingRaces(5)])
        setSeasons(s)
        setUpcoming(u)
        const r = await getRaces(selectedSeason || undefined)
        setRaces(r)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [selectedSeason])

  if (loading) return <PageSkeleton />

  const filtered = races.filter(r =>
    !search || r.name.toLowerCase().includes(search.toLowerCase()) || r.circuit?.name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      {/* Banner */}
      <div className="relative h-64 md:h-80 image-placeholder flex items-end">
        <div className="absolute inset-0 hero-gradient" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="text-xs text-f1-red font-semibold uppercase tracking-[0.15em] mb-2">Schedule</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Races</h1>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <div className="flex gap-1 flex-wrap">
            <button
              onClick={() => setSearchParams({})}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors ${
                !selectedSeason ? 'bg-f1-red text-white' : 'glass text-gray-400 hover:text-white'
              }`}
            >
              All
            </button>
            {seasons.slice(0, 10).map(s => (
              <button
                key={s.id}
                onClick={() => setSearchParams({ season: s.id })}
                className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors ${
                  selectedSeason === s.id ? 'bg-f1-red text-white' : 'glass text-gray-400 hover:text-white'
                }`}
              >
                {s.year}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search races..."
            className="flex-1 min-w-[200px] px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-f1-red/50"
          />
        </div>

        {/* Upcoming */}
        {upcoming.length > 0 && !selectedSeason && !search && (
          <div className="mb-12">
            <SectionHeader label="Next up" title="Upcoming Races" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {upcoming.map(race => (
                <Link key={race.id} to={`/races/${race.id}`}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    className="glass rounded-2xl overflow-hidden card-hover"
                  >
                    <div className="h-36 image-placeholder relative">
                      <div className="absolute top-3 left-3 bg-f1-red text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                        R{race.round}
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="font-bold text-lg leading-tight">{race.name}</p>
                      <p className="text-sm text-gray-500 mt-1">{race.circuit?.name || ''}</p>
                      <p className="text-xs text-gray-600 mt-2">{formatDateShort(race.date)}</p>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* All Races */}
        <SectionHeader
          label="Schedule"
          title={selectedSeason ? `Season ${seasons.find(s => s.id === selectedSeason)?.year}` : 'All Races'}
        />

        {filtered.length === 0 ? (
          <EmptyState title="No races found" description="Import races from the admin panel." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map(race => (
              <Link key={race.id} to={`/races/${race.id}`}>
                <motion.div
                  whileHover={{ y: -4 }}
                  className="glass rounded-2xl overflow-hidden card-hover"
                >
                  <div className="h-36 image-placeholder relative">
                    <div className="absolute top-3 left-3 bg-f1-red/80 text-white text-xs font-bold px-2.5 py-1 rounded-lg backdrop-blur-sm">
                      R{race.round}
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="font-bold text-lg leading-tight">{race.name}</p>
                    <p className="text-sm text-gray-500 mt-1">{race.circuit?.name || ''}</p>
                    <p className="text-xs text-gray-600 mt-2">{formatDateShort(race.date)}</p>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
