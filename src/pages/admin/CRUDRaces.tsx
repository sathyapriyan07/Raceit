import { useState, useEffect } from 'react'
import GlassPanel from '@/components/ui/GlassPanel'
import Loading from '@/components/ui/Loading'
import EmptyState from '@/components/ui/EmptyState'
import { supabase } from '@/lib/supabase'
import type { Season, Circuit } from '@/lib/types'

export default function CRUDRaces() {
  const [races, setRaces] = useState<any[]>([])
  const [seasons, setSeasons] = useState<Season[]>([])
  const [circuits, setCircuits] = useState<Circuit[]>([])
  const [loading, setLoading] = useState(true)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ season_id: '', round: '', name: '', date: '', time: '', circuit_id: '' })

  useEffect(() => { load() }, [])

  async function load() {
    const [r, s, c] = await Promise.all([
      supabase.from('races').select('*, circuit:circuits(*), season:seasons(*)').order('date', { ascending: false }),
      supabase.from('seasons').select('*').order('year', { ascending: false }),
      supabase.from('circuits').select('*').order('name'),
    ])
    setRaces(r.data || [])
    setSeasons(s.data || [])
    setCircuits(c.data || [])
    setLoading(false)
  }

  async function save() {
    const data = {
      season_id: form.season_id,
      round: Number(form.round),
      name: form.name,
      date: form.date,
      time: form.time || null,
      circuit_id: form.circuit_id || null,
    }
    if (editId) {
      await supabase.from('races').update(data).eq('id', editId)
    } else {
      await supabase.from('races').insert(data)
    }
    reset(); load()
  }

  async function remove(id: string) {
    await supabase.from('races').delete().eq('id', id); load()
  }

  function startEdit(r: any) {
    setEditId(r.id)
    setForm({ season_id: r.season_id, round: String(r.round), name: r.name, date: r.date, time: r.time || '', circuit_id: r.circuit_id || '' })
  }

  function reset() {
    setEditId(null); setForm({ season_id: seasons[0]?.id || '', round: '', name: '', date: '', time: '', circuit_id: '' })
  }

  if (loading) return <Loading />

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Manage Races</h1>

      <GlassPanel className="mb-8">
        <h2 className="text-xl font-bold mb-4">{editId ? 'Edit Race' : 'Create Race'}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <select value={form.season_id} onChange={e => setForm({ ...form, season_id: e.target.value })} className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50">
            <option value="" className="bg-f1-dark">Select Season</option>
            {seasons.map(s => <option key={s.id} value={s.id} className="bg-f1-dark">{s.year}</option>)}
          </select>
          <input type="number" value={form.round} onChange={e => setForm({ ...form, round: e.target.value })} placeholder="Round" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Race Name" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <select value={form.circuit_id} onChange={e => setForm({ ...form, circuit_id: e.target.value })} className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50">
            <option value="" className="bg-f1-dark">Select Circuit</option>
            {circuits.map(c => <option key={c.id} value={c.id} className="bg-f1-dark">{c.name}</option>)}
          </select>
        </div>
        <div className="flex gap-2 mt-3">
          <button onClick={save} className="px-4 py-2 rounded-lg bg-f1-red text-white font-medium hover:bg-f1-red/80">{editId ? 'Update' : 'Create'}</button>
          {editId && <button onClick={reset} className="px-4 py-2 rounded-lg glass text-gray-300">Cancel</button>}
        </div>
      </GlassPanel>

      {races.length === 0 ? <EmptyState title="No races" /> : (
        <div className="space-y-2">
          {races.map(r => (
            <GlassPanel key={r.id}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{r.name}</p>
                  <p className="text-sm text-gray-400">{r.season?.year} - Round {r.round} - {r.circuit?.name}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(r)} className="px-3 py-1.5 rounded-lg text-sm glass hover:bg-white/10">Edit</button>
                  <button onClick={() => remove(r.id)} className="px-3 py-1.5 rounded-lg text-sm bg-red-500/20 text-red-400 hover:bg-red-500/30">Delete</button>
                </div>
              </div>
            </GlassPanel>
          ))}
        </div>
      )}
    </div>
  )
}
