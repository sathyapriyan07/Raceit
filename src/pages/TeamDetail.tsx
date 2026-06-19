import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import StatCard from '@/components/ui/StatCard'
import SectionHeader from '@/components/ui/SectionHeader'
import GlassPanel from '@/components/ui/GlassPanel'
import { PageSkeleton } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import { getConstructor, getConstructorStats, getDriverStandings } from '@/lib/api'
import type { Constructor, DriverStandingWithRelations } from '@/lib/types'
import { getFlag } from '@/lib/constants'

export default function TeamDetail() {
  const { id } = useParams<{ id: string }>()
  const [team, setTeam] = useState<Constructor | null>(null)
  const [stats, setStats] = useState({ wins: 0, podiums: 0, races: 0, points: 0 })
  const [drivers, setDrivers] = useState<DriverStandingWithRelations[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    async function load() {
      try {
        const [t, s, ds] = await Promise.all([
          getConstructor(id!),
          getConstructorStats(id!),
          getDriverStandings(),
        ])
        setTeam(t)
        setStats(s)
        setDrivers(ds.filter(d => d.constructor_id === id!))
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return <PageSkeleton />
  if (!team) return <EmptyState title="Team not found" />

  return (
    <div>
      <section className="relative h-[60vh] md:h-[70vh] overflow-hidden">
        {team.image_url ? (
          <img src={team.image_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 image-placeholder" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 lg:p-16 max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            {team.nationality && (
              <p className="text-xs text-f1-red font-semibold uppercase tracking-[0.15em] mb-2">
                {getFlag(team.nationality)} {team.nationality}
              </p>
            )}
            <h1 className="text-4xl md:text-7xl font-bold tracking-tight leading-[1.05]">
              {team.name}
            </h1>
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          <StatCard label="Wins" value={stats.wins} color="text-f1-gold" />
          <StatCard label="Podiums" value={stats.podiums} color="text-f1-silver" />
          <StatCard label="Races" value={stats.races} />
          <StatCard label="Points" value={stats.points} color="text-f1-red" />
        </div>

        {team.biography && (
          <GlassPanel className="mb-8">
            <SectionHeader label="About" title="Overview" />
            <p className="text-gray-400 leading-relaxed mt-4">{team.biography}</p>
          </GlassPanel>
        )}

        {drivers.length > 0 && (
          <GlassPanel className="mb-8">
            <SectionHeader label="Lineup" title="Current Drivers" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
              {drivers.map(d => (
                <Link key={d.id} to={`/drivers/${d.driver_id}`}>
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                    <div className="w-10 h-10 rounded-full image-placeholder" />
                    <div className="flex-1">
                      <p className="font-medium">{d.driver?.first_name} {d.driver?.last_name}</p>
                      <p className="text-sm text-gray-500">{d.points} pts</p>
                    </div>
                    <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              ))}
            </div>
          </GlassPanel>
        )}
      </div>
    </div>
  )
}
