import { useState, useEffect } from 'react'
import GlassPanel from '@/components/ui/GlassPanel'
import Loading from '@/components/ui/Loading'
import EmptyState from '@/components/ui/EmptyState'
import { supabase } from '@/lib/supabase'
import type { Constructor } from '@/lib/types'

export default function CRUDConstructors() {
  const [teams, setTeams] = useState<Constructor[]>([])
  const [loading, setLoading] = useState(true)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', nationality: '', image_url: '', biography: '' })

  useEffect(() => { load() }, [])

  async function load() {
    const { data } = await supabase.from('constructors').select('*').order('name')
    setTeams(data || []); setLoading(false)
  }

  async function save() {
    const data = { name: form.name, nationality: form.nationality || null, image_url: form.image_url || null, biography: form.biography || null }
    if (editId) { await supabase.from('constructors').update(data).eq('id', editId) }
    else { await supabase.from('constructors').insert(data) }
    reset(); load()
  }

  async function remove(id: string) {
    await supabase.from('constructors').delete().eq('id', id); load()
  }

  function startEdit(t: Constructor) {
    setEditId(t.id); setForm({ name: t.name, nationality: t.nationality || '', image_url: t.image_url || '', biography: t.biography || '' })
  }

  function reset() {
    setEditId(null); setForm({ name: '', nationality: '', image_url: '', biography: '' })
  }

  if (loading) return <Loading />

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Manage Teams</h1>

      <GlassPanel className="mb-8">
        <h2 className="text-xl font-bold mb-4">{editId ? 'Edit Team' : 'Create Team'}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Team Name" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.nationality} onChange={e => setForm({ ...form, nationality: e.target.value })} placeholder="Nationality" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="url" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} placeholder="Image URL" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <textarea value={form.biography} onChange={e => setForm({ ...form, biography: e.target.value })} placeholder="Biography" className="col-span-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50 min-h-[80px]" />
        </div>
        <div className="flex gap-2 mt-3">
          <button onClick={save} className="px-4 py-2 rounded-lg bg-f1-red text-white font-medium hover:bg-f1-red/80">{editId ? 'Update' : 'Create'}</button>
          {editId && <button onClick={reset} className="px-4 py-2 rounded-lg glass text-gray-300">Cancel</button>}
        </div>
      </GlassPanel>

      {teams.length === 0 ? <EmptyState title="No teams" /> : (
        <div className="space-y-2">
          {teams.map(t => (
            <GlassPanel key={t.id}>
              <div className="flex items-center justify-between">
                <p className="font-semibold">{t.name}</p>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(t)} className="px-3 py-1.5 rounded-lg text-sm glass hover:bg-white/10">Edit</button>
                  <button onClick={() => remove(t.id)} className="px-3 py-1.5 rounded-lg text-sm bg-red-500/20 text-red-400 hover:bg-red-500/30">Delete</button>
                </div>
              </div>
            </GlassPanel>
          ))}
        </div>
      )}
    </div>
  )
}
