import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import StatCard from '@/components/ui/StatCard'
import SectionHeader from '@/components/ui/SectionHeader'
import GlassPanel from '@/components/ui/GlassPanel'
import { PageSkeleton } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import { getDriver, getDriverStats, getDriverTeamHistory } from '@/lib/api'
import type { Driver, DriverTeamHistoryWithRelations } from '@/lib/types'
import { getFlag } from '@/lib/constants'

export default function DriverDetail() {
  const { id } = useParams<{ id: string }>()
  const [driver, setDriver] = useState<Driver | null>(null)
  const [stats, setStats] = useState({ wins: 0, podiums: 0, races: 0, points: 0 })
  const [teamHistory, setTeamHistory] = useState<DriverTeamHistoryWithRelations[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    async function load() {
      try {
        const [d, s, th] = await Promise.all([
          getDriver(id!),
          getDriverStats(id!),
          getDriverTeamHistory(id!),
        ])
        setDriver(d)
        setStats(s)
        setTeamHistory(th)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return <PageSkeleton />
  if (!driver) return <EmptyState title="Driver not found" />

  return (
    <div>
      {/* Documentary-style Hero */}
      <section className="relative h-[70vh] md:h-[80vh] overflow-hidden">
        {driver.image_url ? (
          <img src={driver.image_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 image-placeholder" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 lg:p-16 max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            {driver.nationality && (
              <p className="text-xs text-f1-red font-semibold uppercase tracking-[0.15em] mb-2">
                {getFlag(driver.nationality)} {driver.nationality}
              </p>
            )}
            <h1 className="text-4xl md:text-7xl font-bold tracking-tight leading-[1.05] mb-2">
              {driver.first_name} {driver.last_name}
            </h1>
            {driver.code && <p className="text-xl text-gray-500 font-mono">{driver.code}</p>}
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          <StatCard label="Wins" value={stats.wins} color="text-f1-gold" />
          <StatCard label="Podiums" value={stats.podiums} color="text-f1-silver" />
          <StatCard label="Races" value={stats.races} />
          <StatCard label="Points" value={stats.points} color="text-f1-red" />
        </div>

        {/* Biography */}
        {driver.biography && (
          <GlassPanel className="mb-8">
            <SectionHeader label="About" title="Biography" />
            <p className="text-gray-400 leading-relaxed mt-4">{driver.biography}</p>
          </GlassPanel>
        )}

        {/* Personal Info */}
        {driver.date_of_birth && (
          <GlassPanel className="mb-8">
            <SectionHeader label="Info" title="Personal Information" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-4">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Date of Birth</p>
                <p className="font-medium">{new Date(driver.date_of_birth).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Nationality</p>
                <p className="font-medium">{driver.nationality}</p>
              </div>
            </div>
          </GlassPanel>
        )}

        {/* Team History */}
        {teamHistory.length > 0 && (
          <GlassPanel>
            <SectionHeader label="Career" title="Team History" />
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-gray-500 text-xs uppercase tracking-wider">
                    <th className="text-left py-3 px-2">Team</th>
                    <th className="text-right py-3 px-2">Season</th>
                  </tr>
                </thead>
                <tbody>
                  {teamHistory.map(th => (
                    <tr key={th.id} className="border-b border-white/5 hover:bg-white/[0.03] transition-colors">
                      <td className="py-3 px-2">
                        <Link to={`/teams/${th.constructor_id}`} className="font-medium text-white hover:text-f1-red transition-colors">
                          {th.constructor?.name}
                        </Link>
                      </td>
                      <td className="py-3 px-2 text-right text-gray-400">{th.season?.year}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassPanel>
        )}
      </div>
    </div>
  )
}
