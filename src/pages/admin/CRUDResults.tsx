import { useState, useEffect } from 'react'
import GlassPanel from '@/components/ui/GlassPanel'
import Loading from '@/components/ui/Loading'
import EmptyState from '@/components/ui/EmptyState'
import { supabase } from '@/lib/supabase'
import type { Driver, Constructor } from '@/lib/types'

export default function CRUDResults() {
  const [results, setResults] = useState<any[]>([])
  const [races, setRaces] = useState<any[]>([])
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [constructors, setConstructors] = useState<Constructor[]>([])
  const [loading, setLoading] = useState(true)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ race_id: '', driver_id: '', constructor_id: '', grid: '', position: '', position_text: '', points: '0', laps: '', time: '', status: '' })

  useEffect(() => { load() }, [])

  async function load() {
    const [r, racesRes, d, c] = await Promise.all([
      supabase.from('results').select('*, driver:drivers(*), constructor:constructors(*), race:races(*)').order('created_at', { ascending: false }).limit(50),
      supabase.from('races').select('*, season:seasons(*)').order('date', { ascending: false }).limit(50),
      supabase.from('drivers').select('*').order('last_name'),
      supabase.from('constructors').select('*').order('name'),
    ])
    setResults(r.data || [])
    setRaces(racesRes.data || [])
    setDrivers(d.data || [])
    setConstructors(c.data || [])
    setLoading(false)
  }

  async function save() {
    const data = {
      race_id: form.race_id, driver_id: form.driver_id, constructor_id: form.constructor_id,
      grid: form.grid ? Number(form.grid) : null, position: form.position ? Number(form.position) : null,
      position_text: form.position_text || null, points: Number(form.points) || 0,
      laps: form.laps ? Number(form.laps) : null, time: form.time || null, status: form.status || null,
    }
    if (editId) { await supabase.from('results').update(data).eq('id', editId) }
    else { await supabase.from('results').insert(data) }
    reset(); load()
  }

  async function remove(id: string) {
    await supabase.from('results').delete().eq('id', id); load()
  }

  function startEdit(r: any) {
    setEditId(r.id)
    setForm({
      race_id: r.race_id, driver_id: r.driver_id, constructor_id: r.constructor_id,
      grid: String(r.grid || ''), position: String(r.position || ''),
      position_text: r.position_text || '', points: String(r.points),
      laps: String(r.laps || ''), time: r.time || '', status: r.status || '',
    })
  }

  function reset() {
    setEditId(null)
    setForm({ race_id: '', driver_id: '', constructor_id: '', grid: '', position: '', position_text: '', points: '0', laps: '', time: '', status: '' })
  }

  if (loading) return <Loading />

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Manage Results</h1>

      <GlassPanel className="mb-8">
        <h2 className="text-xl font-bold mb-4">{editId ? 'Edit Result' : 'Create Result'}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <select value={form.race_id} onChange={e => setForm({ ...form, race_id: e.target.value })} className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50">
            <option value="" className="bg-f1-dark">Select Race</option>
            {races.map(r => <option key={r.id} value={r.id} className="bg-f1-dark">{r.name} ({r.season?.year})</option>)}
          </select>
          <select value={form.driver_id} onChange={e => setForm({ ...form, driver_id: e.target.value })} className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50">
            <option value="" className="bg-f1-dark">Select Driver</option>
            {drivers.map(d => <option key={d.id} value={d.id} className="bg-f1-dark">{d.first_name} {d.last_name}</option>)}
          </select>
          <select value={form.constructor_id} onChange={e => setForm({ ...form, constructor_id: e.target.value })} className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50">
            <option value="" className="bg-f1-dark">Select Constructor</option>
            {constructors.map(c => <option key={c.id} value={c.id} className="bg-f1-dark">{c.name}</option>)}
          </select>
          <input type="number" value={form.grid} onChange={e => setForm({ ...form, grid: e.target.value })} placeholder="Grid" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="number" value={form.position} onChange={e => setForm({ ...form, position: e.target.value })} placeholder="Position" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.position_text} onChange={e => setForm({ ...form, position_text: e.target.value })} placeholder="Position Text" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="number" step="0.01" value={form.points} onChange={e => setForm({ ...form, points: e.target.value })} placeholder="Points" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="number" value={form.laps} onChange={e => setForm({ ...form, laps: e.target.value })} placeholder="Laps" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} placeholder="Time" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} placeholder="Status" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
        </div>
        <div className="flex gap-2 mt-3">
          <button onClick={save} className="px-4 py-2 rounded-lg bg-f1-red text-white font-medium hover:bg-f1-red/80">{editId ? 'Update' : 'Create'}</button>
          {editId && <button onClick={reset} className="px-4 py-2 rounded-lg glass text-gray-300">Cancel</button>}
        </div>
      </GlassPanel>

      {results.length === 0 ? <EmptyState title="No results" /> : (
        <div className="space-y-2">
          {results.map(r => (
            <GlassPanel key={r.id}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{r.driver?.first_name} {r.driver?.last_name}</p>
                  <p className="text-sm text-gray-400">{r.race?.name} - P{r.position} ({r.points} pts)</p>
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
