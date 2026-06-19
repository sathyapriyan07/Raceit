import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import StatCard from '@/components/ui/StatCard'
import SectionHeader from '@/components/ui/SectionHeader'
import GlassPanel from '@/components/ui/GlassPanel'
import { PageSkeleton } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import { getCircuit, getRacesByCircuit } from '@/lib/api'
import type { Circuit, RaceWithRelations } from '@/lib/types'
import { formatDateShort } from '@/lib/utils'

export default function CircuitDetail() {
  const { id } = useParams<{ id: string }>()
  const [circuit, setCircuit] = useState<Circuit | null>(null)
  const [races, setRaces] = useState<RaceWithRelations[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    async function load() {
      try {
        const [c, r] = await Promise.all([
          getCircuit(id!),
          getRacesByCircuit(id!),
        ])
        setCircuit(c)
        setRaces(r)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return <PageSkeleton />
  if (!circuit) return <EmptyState title="Circuit not found" />

  return (
    <div>
      <section className="relative h-[60vh] md:h-[70vh] overflow-hidden">
        {circuit.image_url ? (
          <img src={circuit.image_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 image-placeholder" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 lg:p-16 max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <p className="text-xs text-f1-red font-semibold uppercase tracking-[0.15em] mb-2">Circuit</p>
            <h1 className="text-4xl md:text-7xl font-bold tracking-tight leading-[1.05] mb-2">
              {circuit.name}
            </h1>
            <p className="text-lg text-gray-400">{circuit.location}, {circuit.country}</p>
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {circuit.length && <StatCard label="Length" value={circuit.length} color="text-f1-red" />}
          {circuit.turns && <StatCard label="Turns" value={circuit.turns} />}
          {circuit.lap_record && <StatCard label="Lap Record" value={circuit.lap_record} color="text-f1-gold" />}
          {circuit.lap_record_driver && (
            <StatCard label="Record Holder" value={circuit.lap_record_driver} />
          )}
        </div>

        {circuit.description && (
          <GlassPanel className="mb-8">
            <SectionHeader label="About" title="Overview" />
            <p className="text-gray-400 leading-relaxed mt-4">{circuit.description}</p>
          </GlassPanel>
        )}

        {circuit.lat && circuit.lng && (
          <GlassPanel className="mb-8">
            <SectionHeader label="Map" title="Location" />
            <div className="aspect-[21/9] rounded-xl overflow-hidden bg-white/5 mt-4">
              <iframe
                title="Circuit Location"
                width="100%"
                height="100%"
                frameBorder="0"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${circuit.lng - 0.1},${circuit.lat - 0.1},${circuit.lng + 0.1},${circuit.lat + 0.1}&layer=mapnik&marker=${circuit.lat},${circuit.lng}`}
                className="grayscale opacity-70"
              />
            </div>
          </GlassPanel>
        )}

        {races.length > 0 && (
          <GlassPanel>
            <SectionHeader label="History" title="Race History" />
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-gray-500 text-xs uppercase tracking-wider">
                    <th className="text-left py-3 px-2">Race</th>
                    <th className="text-left py-3 px-2">Season</th>
                    <th className="text-right py-3 px-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {races.slice(0, 20).map(r => (
                    <tr key={r.id} className="border-b border-white/5 hover:bg-white/[0.03] transition-colors">
                      <td className="py-3 px-2">
                        <Link to={`/races/${r.id}`} className="font-medium text-white hover:text-f1-red transition-colors">{r.name}</Link>
                      </td>
                      <td className="py-3 px-2 text-gray-400">{r.season?.year}</td>
                      <td className="py-3 px-2 text-right text-gray-400">{formatDateShort(r.date)}</td>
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
