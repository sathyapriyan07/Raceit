import { useState, useEffect } from 'react'
import GlassPanel from '@/components/ui/GlassPanel'
import Loading from '@/components/ui/Loading'
import EmptyState from '@/components/ui/EmptyState'
import { supabase } from '@/lib/supabase'
import type { Circuit } from '@/lib/types'

export default function CRUDCircuits() {
  const [circuits, setCircuits] = useState<Circuit[]>([])
  const [loading, setLoading] = useState(true)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', location: '', country: '', length: '', turns: '', lap_record: '', lap_record_driver: '', lap_record_year: '', image_url: '', description: '' })

  useEffect(() => { load() }, [])

  async function load() {
    const { data } = await supabase.from('circuits').select('*').order('name')
    setCircuits(data || []); setLoading(false)
  }

  async function save() {
    const data = {
      name: form.name, location: form.location || null, country: form.country || null,
      length: form.length || null, turns: form.turns ? Number(form.turns) : null,
      lap_record: form.lap_record || null, lap_record_driver: form.lap_record_driver || null,
      lap_record_year: form.lap_record_year ? Number(form.lap_record_year) : null,
      image_url: form.image_url || null, description: form.description || null,
    }
    if (editId) { await supabase.from('circuits').update(data).eq('id', editId) }
    else { await supabase.from('circuits').insert(data) }
    reset(); load()
  }

  async function remove(id: string) {
    await supabase.from('circuits').delete().eq('id', id); load()
  }

  function startEdit(c: Circuit) {
    setEditId(c.id)
    setForm({
      name: c.name, location: c.location || '', country: c.country || '',
      length: c.length || '', turns: String(c.turns || ''), lap_record: c.lap_record || '',
      lap_record_driver: c.lap_record_driver || '', lap_record_year: String(c.lap_record_year || ''),
      image_url: c.image_url || '', description: c.description || '',
    })
  }

  function reset() {
    setEditId(null); setForm({ name: '', location: '', country: '', length: '', turns: '', lap_record: '', lap_record_driver: '', lap_record_year: '', image_url: '', description: '' })
  }

  if (loading) return <Loading />

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Manage Circuits</h1>

      <GlassPanel className="mb-8">
        <h2 className="text-xl font-bold mb-4">{editId ? 'Edit Circuit' : 'Create Circuit'}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Circuit Name" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Location" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} placeholder="Country" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.length} onChange={e => setForm({ ...form, length: e.target.value })} placeholder="Length (e.g. 5.303 km)" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="number" value={form.turns} onChange={e => setForm({ ...form, turns: e.target.value })} placeholder="Turns" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.lap_record} onChange={e => setForm({ ...form, lap_record: e.target.value })} placeholder="Lap Record" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.lap_record_driver} onChange={e => setForm({ ...form, lap_record_driver: e.target.value })} placeholder="Lap Record Driver" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="number" value={form.lap_record_year} onChange={e => setForm({ ...form, lap_record_year: e.target.value })} placeholder="Lap Record Year" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="url" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} placeholder="Image URL" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Description" className="col-span-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50 min-h-[80px]" />
        </div>
        <div className="flex gap-2 mt-3">
          <button onClick={save} className="px-4 py-2 rounded-lg bg-f1-red text-white font-medium hover:bg-f1-red/80">{editId ? 'Update' : 'Create'}</button>
          {editId && <button onClick={reset} className="px-4 py-2 rounded-lg glass text-gray-300">Cancel</button>}
        </div>
      </GlassPanel>

      {circuits.length === 0 ? <EmptyState title="No circuits" /> : (
        <div className="space-y-2">
          {circuits.map(c => (
            <GlassPanel key={c.id}>
              <div className="flex items-center justify-between">
                <p className="font-semibold">{c.name}</p>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(c)} className="px-3 py-1.5 rounded-lg text-sm glass hover:bg-white/10">Edit</button>
                  <button onClick={() => remove(c.id)} className="px-3 py-1.5 rounded-lg text-sm bg-red-500/20 text-red-400 hover:bg-red-500/30">Delete</button>
                </div>
              </div>
            </GlassPanel>
          ))}
        </div>
      )}
    </div>
  )
}
