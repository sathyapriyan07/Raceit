import { useState, useEffect } from 'react'
import GlassPanel from '@/components/ui/GlassPanel'
import Loading from '@/components/ui/Loading'
import EmptyState from '@/components/ui/EmptyState'
import { supabase } from '@/lib/supabase'
import type { Driver } from '@/lib/types'

export default function CRUDDrivers() {
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [loading, setLoading] = useState(true)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ code: '', first_name: '', last_name: '', date_of_birth: '', nationality: '', image_url: '', biography: '' })

  useEffect(() => { load() }, [])

  async function load() {
    const { data } = await supabase.from('drivers').select('*').order('last_name')
    setDrivers(data || []); setLoading(false)
  }

  async function save() {
    const data = {
      code: form.code || null, first_name: form.first_name, last_name: form.last_name,
      date_of_birth: form.date_of_birth || null, nationality: form.nationality || null,
      image_url: form.image_url || null, biography: form.biography || null,
    }
    if (editId) { await supabase.from('drivers').update(data).eq('id', editId) }
    else { await supabase.from('drivers').insert(data) }
    reset(); load()
  }

  async function remove(id: string) {
    await supabase.from('drivers').delete().eq('id', id); load()
  }

  function startEdit(d: Driver) {
    setEditId(d.id); setForm({ code: d.code || '', first_name: d.first_name, last_name: d.last_name, date_of_birth: d.date_of_birth || '', nationality: d.nationality || '', image_url: d.image_url || '', biography: d.biography || '' })
  }

  function reset() {
    setEditId(null); setForm({ code: '', first_name: '', last_name: '', date_of_birth: '', nationality: '', image_url: '', biography: '' })
  }

  if (loading) return <Loading />

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Manage Drivers</h1>

      <GlassPanel className="mb-8">
        <h2 className="text-xl font-bold mb-4">{editId ? 'Edit Driver' : 'Create Driver'}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input type="text" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="Code (e.g. HAM)" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.first_name} onChange={e => setForm({ ...form, first_name: e.target.value })} placeholder="First Name" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.last_name} onChange={e => setForm({ ...form, last_name: e.target.value })} placeholder="Last Name" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="date" value={form.date_of_birth} onChange={e => setForm({ ...form, date_of_birth: e.target.value })} className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.nationality} onChange={e => setForm({ ...form, nationality: e.target.value })} placeholder="Nationality" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="url" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} placeholder="Image URL" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <textarea value={form.biography} onChange={e => setForm({ ...form, biography: e.target.value })} placeholder="Biography" className="col-span-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50 min-h-[80px]" />
        </div>
        <div className="flex gap-2 mt-3">
          <button onClick={save} className="px-4 py-2 rounded-lg bg-f1-red text-white font-medium hover:bg-f1-red/80">{editId ? 'Update' : 'Create'}</button>
          {editId && <button onClick={reset} className="px-4 py-2 rounded-lg glass text-gray-300">Cancel</button>}
        </div>
      </GlassPanel>

      {drivers.length === 0 ? <EmptyState title="No drivers" /> : (
        <div className="space-y-2">
          {drivers.map(d => (
            <GlassPanel key={d.id}>
              <div className="flex items-center justify-between">
                <p className="font-semibold">{d.first_name} {d.last_name} {d.code && <span className="text-sm text-gray-400">({d.code})</span>}</p>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(d)} className="px-3 py-1.5 rounded-lg text-sm glass hover:bg-white/10">Edit</button>
                  <button onClick={() => remove(d.id)} className="px-3 py-1.5 rounded-lg text-sm bg-red-500/20 text-red-400 hover:bg-red-500/30">Delete</button>
                </div>
              </div>
            </GlassPanel>
          ))}
        </div>
      )}
    </div>
  )
}
