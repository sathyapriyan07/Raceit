import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PageSkeleton } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import { getConstructors } from '@/lib/api'
import type { Constructor } from '@/lib/types'
import { getFlag } from '@/lib/constants'

export default function Teams() {
  const [teams, setTeams] = useState<Constructor[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const t = await getConstructors()
        setTeams(t)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = teams.filter(t =>
    !search || t.name.toLowerCase().includes(search.toLowerCase()) || (t.nationality || '').toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <PageSkeleton />

  return (
    <div>
      <div className="relative h-56 md:h-72 image-placeholder flex items-end">
        <div className="absolute inset-0 hero-gradient" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="text-xs text-f1-red font-semibold uppercase tracking-[0.15em] mb-2">Constructors</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Teams</h1>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search teams..."
            className="w-full max-w-md px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:border-f1-red/50 text-sm"
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No teams found" description={search ? 'Try a different search.' : 'Import teams from the admin panel.'} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map(t => (
              <Link key={t.id} to={`/teams/${t.id}`}>
                <motion.div
                  whileHover={{ y: -4 }}
                  className="glass rounded-2xl overflow-hidden card-hover"
                >
                  <div className="aspect-[16/10] image-placeholder relative">
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                      <p className="font-bold text-lg leading-tight">{t.name}</p>
                      {t.nationality && (
                        <p className="text-sm text-gray-400 mt-0.5">{getFlag(t.nationality)} {t.nationality}</p>
                      )}
                    </div>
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
