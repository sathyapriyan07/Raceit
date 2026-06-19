import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import SectionHeader from '@/components/ui/SectionHeader'
import Podium from '@/components/ui/Podium'
import StandingsTable from '@/components/ui/StandingsTable'
import { PageSkeleton } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import { getDriverStandings, getConstructorStandings, getSeasons } from '@/lib/api'
import type { DriverStandingWithRelations, ConstructorStandingWithRelations, Season } from '@/lib/types'

export default function Results() {
  const [tab, setTab] = useState<'drivers' | 'constructors'>('drivers')
  const [driverStandings, setDriverStandings] = useState<DriverStandingWithRelations[]>([])
  const [constructorStandings, setConstructorStandings] = useState<ConstructorStandingWithRelations[]>([])
  const [seasons, setSeasons] = useState<Season[]>([])
  const [selectedSeason, setSelectedSeason] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const s = await getSeasons()
        setSeasons(s)
        if (s.length > 0) setSelectedSeason(s[0].id)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  useEffect(() => {
    async function loadStandings() {
      if (!selectedSeason) return
      setLoading(true)
      try {
        const [ds, cs] = await Promise.all([
          getDriverStandings(selectedSeason),
          getConstructorStandings(selectedSeason),
        ])
        setDriverStandings(ds)
        setConstructorStandings(cs)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadStandings()
  }, [selectedSeason])

  if (loading && driverStandings.length === 0 && constructorStandings.length === 0) return <PageSkeleton />

  return (
    <div>
      {/* Banner */}
      <div className="relative h-56 md:h-72 image-placeholder flex items-end">
        <div className="absolute inset-0 hero-gradient" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="text-xs text-f1-red font-semibold uppercase tracking-[0.15em] mb-2">Championship</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Standings</h1>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Controls */}
        <div className="flex flex-wrap items-center gap-4 mb-8">
          <div className="flex gap-1 border-b border-white/10">
            <button
              onClick={() => setTab('drivers')}
              className={`relative px-5 py-3 text-xs font-semibold uppercase tracking-wider transition-colors ${
                tab === 'drivers' ? 'text-f1-red' : 'text-gray-500 hover:text-white'
              }`}
            >
              Drivers
              {tab === 'drivers' && <motion.span layoutId="standings-tab" className="absolute bottom-0 left-2 right-2 h-0.5 bg-f1-red rounded-full" />}
            </button>
            <button
              onClick={() => setTab('constructors')}
              className={`relative px-5 py-3 text-xs font-semibold uppercase tracking-wider transition-colors ${
                tab === 'constructors' ? 'text-f1-red' : 'text-gray-500 hover:text-white'
              }`}
            >
              Constructors
              {tab === 'constructors' && <motion.span layoutId="standings-tab" className="absolute bottom-0 left-2 right-2 h-0.5 bg-f1-red rounded-full" />}
            </button>
          </div>
          <select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            className="px-4 py-2 rounded-xl glass text-sm text-white border-none focus:outline-none focus:ring-1 focus:ring-f1-red/30"
          >
            {seasons.map(s => (
              <option key={s.id} value={s.id} className="bg-[#050505]">{s.year}</option>
            ))}
          </select>
        </div>

        {/* Podium + Standings */}
        {tab === 'drivers' ? (
          driverStandings.length === 0 ? (
            <EmptyState title="No driver standings" description="Import race results to see standings." />
          ) : (
            <>
              <SectionHeader label="Top 3" title="Championship Leaders" />
              <Podium
                items={driverStandings.slice(0, 3).map(s => ({
                  position: s.position || driverStandings.indexOf(s) + 1,
                  driver_id: s.driver_id,
                  name: `${s.driver?.first_name} ${s.driver?.last_name}`,
                  teamName: s.driver?.code || '',
                  points: s.points,
                }))}
                type="drivers"
              />
              <div className="mt-8 glass rounded-2xl overflow-hidden">
                <StandingsTable
                  type="drivers"
                  data={driverStandings.map(s => ({
                    id: s.id,
                    driver_id: s.driver_id,
                    driver_name: `${s.driver?.first_name} ${s.driver?.last_name}`,
                    constructor_name: '',
                    points: s.points,
                    position: s.position,
                    wins: s.wins,
                  }))}
                />
              </div>
            </>
          )
        ) : (
          constructorStandings.length === 0 ? (
            <EmptyState title="No constructor standings" description="Import race results to see standings." />
          ) : (
            <>
              <SectionHeader label="Top 3" title="Championship Leaders" />
              <Podium
                items={constructorStandings.slice(0, 3).map(s => ({
                  position: s.position || constructorStandings.indexOf(s) + 1,
                  constructor_id: s.constructor_id,
                  name: s.constructor?.name || '',
                  points: s.points,
                }))}
                type="constructors"
              />
              <div className="mt-8 glass rounded-2xl overflow-hidden">
                <StandingsTable
                  type="constructors"
                  data={constructorStandings.map(s => ({
                    id: s.id,
                    constructor_id: s.constructor_id,
                    constructor_name: s.constructor?.name || '',
                    points: s.points,
                    position: s.position,
                    wins: s.wins,
                  }))}
                />
              </div>
            </>
          )
        )}
      </div>
    </div>
  )
}
