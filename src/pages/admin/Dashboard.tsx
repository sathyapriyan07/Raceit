import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import GlassPanel from '@/components/ui/GlassPanel'
import Loading from '@/components/ui/Loading'
import { supabase } from '@/lib/supabase'

export default function AdminDashboard() {
  const [stats, setStats] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const tables = ['seasons', 'races', 'drivers', 'constructors', 'circuits', 'results', 'qualifying', 'sprint_results']
        const counts: Record<string, number> = {}
        for (const table of tables) {
          const { count } = await supabase.from(table).select('*', { count: 'exact', head: true })
          counts[table] = count || 0
        }
        setStats(counts)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <Loading />

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {Object.entries(stats).map(([key, value]) => (
          <GlassPanel key={key}>
            <p className="text-3xl font-bold text-f1-red">{value}</p>
            <p className="text-sm text-gray-400 mt-1 capitalize">{key.replace(/_/g, ' ')}</p>
          </GlassPanel>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link to="/admin/import/seasons">
          <GlassPanel hover>
            <h3 className="font-semibold">Import Data</h3>
            <p className="text-sm text-gray-400 mt-1">Import seasons, races, drivers, and more from Jolpica API</p>
          </GlassPanel>
        </Link>
        <Link to="/admin/crud/seasons">
          <GlassPanel hover>
            <h3 className="font-semibold">Manage Data</h3>
            <p className="text-sm text-gray-400 mt-1">Create, edit, and delete database records</p>
          </GlassPanel>
        </Link>
        <Link to="/admin/featured">
          <GlassPanel hover>
            <h3 className="font-semibold">Featured Content</h3>
            <p className="text-sm text-gray-400 mt-1">Manage featured drivers, teams, and circuits</p>
          </GlassPanel>
        </Link>
        <Link to="/admin/hero-banners">
          <GlassPanel hover>
            <h3 className="font-semibold">Hero Banners</h3>
            <p className="text-sm text-gray-400 mt-1">Manage homepage hero banners</p>
          </GlassPanel>
        </Link>
      </div>
    </div>
  )
}
