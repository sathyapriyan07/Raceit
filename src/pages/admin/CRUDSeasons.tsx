import { useState, useEffect } from 'react'
import GlassPanel from '@/components/ui/GlassPanel'
import Loading from '@/components/ui/Loading'
import EmptyState from '@/components/ui/EmptyState'
import { supabase } from '@/lib/supabase'
import type { Season } from '@/lib/types'

export default function CRUDSeasons() {
  const [seasons, setSeasons] = useState<Season[]>([])
  const [loading, setLoading] = useState(true)
  const [editId, setEditId] = useState<string | null>(null)
  const [year, setYear] = useState('')
  const [url, setUrl] = useState('')

  useEffect(() => { load() }, [])

  async function load() {
    const { data } = await supabase.from('seasons').select('*').order('year', { ascending: false })
    setSeasons(data || [])
    setLoading(false)
  }

  async function create() {
    await supabase.from('seasons').insert({ year: Number(year), url: url || null })
    setYear(''); setUrl(''); load()
  }

  async function update(id: string) {
    await supabase.from('seasons').update({ year: Number(year), url: url || null }).eq('id', id)
    setEditId(null); setYear(''); setUrl(''); load()
  }

  async function remove(id: string) {
    await supabase.from('seasons').delete().eq('id', id)
    load()
  }

  function startEdit(s: Season) {
    setEditId(s.id); setYear(String(s.year)); setUrl(s.url || '')
  }

  if (loading) return <Loading />

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Manage Seasons</h1>

      <GlassPanel className="mb-8">
        <h2 className="text-xl font-bold mb-4">{editId ? 'Edit Season' : 'Create Season'}</h2>
        <div className="flex flex-wrap gap-3">
          <input type="number" value={year} onChange={e => setYear(e.target.value)} placeholder="Year" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white w-32 focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={url} onChange={e => setUrl(e.target.value)} placeholder="URL (optional)" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white flex-1 min-w-[200px] focus:outline-none focus:border-f1-red/50" />
          {editId ? (
            <>
              <button onClick={() => update(editId)} className="px-4 py-2 rounded-lg bg-f1-red text-white font-medium hover:bg-f1-red/80">Update</button>
              <button onClick={() => { setEditId(null); setYear(''); setUrl('') }} className="px-4 py-2 rounded-lg glass text-gray-300">Cancel</button>
            </>
          ) : (
            <button onClick={create} className="px-4 py-2 rounded-lg bg-f1-red text-white font-medium hover:bg-f1-red/80">Create</button>
          )}
        </div>
      </GlassPanel>

      {seasons.length === 0 ? (
        <EmptyState title="No seasons" description="Import or create seasons." />
      ) : (
        <div className="space-y-2">
          {seasons.map(s => (
            <GlassPanel key={s.id}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{s.year}</p>
                  {s.url && <p className="text-sm text-gray-500 truncate max-w-md">{s.url}</p>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(s)} className="px-3 py-1.5 rounded-lg text-sm glass hover:bg-white/10">Edit</button>
                  <button onClick={() => remove(s.id)} className="px-3 py-1.5 rounded-lg text-sm bg-red-500/20 text-red-400 hover:bg-red-500/30">Delete</button>
                </div>
              </div>
            </GlassPanel>
          ))}
        </div>
      )}
    </div>
  )
}
