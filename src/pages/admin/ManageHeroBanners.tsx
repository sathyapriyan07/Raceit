import { useState, useEffect } from 'react'
import GlassPanel from '@/components/ui/GlassPanel'
import Loading from '@/components/ui/Loading'
import EmptyState from '@/components/ui/EmptyState'
import { supabase } from '@/lib/supabase'
import type { HeroBanner } from '@/lib/types'

export default function ManageHeroBanners() {
  const [banners, setBanners] = useState<HeroBanner[]>([])
  const [loading, setLoading] = useState(true)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ title: '', subtitle: '', image_url: '', entity_type: '', entity_id: '', sort_order: '0', active: true })

  useEffect(() => { load() }, [])

  async function load() {
    const { data } = await supabase.from('hero_banners').select('*').order('sort_order')
    setBanners(data || []); setLoading(false)
  }

  async function save() {
    const data = {
      title: form.title, subtitle: form.subtitle || null, image_url: form.image_url || null,
      entity_type: form.entity_type || null, entity_id: form.entity_id || null,
      sort_order: Number(form.sort_order), active: form.active,
    }
    if (editId) { await supabase.from('hero_banners').update(data).eq('id', editId) }
    else { await supabase.from('hero_banners').insert(data) }
    reset(); load()
  }

  async function remove(id: string) {
    await supabase.from('hero_banners').delete().eq('id', id); load()
  }

  function startEdit(b: HeroBanner) {
    setEditId(b.id)
    setForm({
      title: b.title, subtitle: b.subtitle || '', image_url: b.image_url || '',
      entity_type: b.entity_type || '', entity_id: b.entity_id || '',
      sort_order: String(b.sort_order), active: b.active,
    })
  }

  function reset() {
    setEditId(null)
    setForm({ title: '', subtitle: '', image_url: '', entity_type: '', entity_id: '', sort_order: '0', active: true })
  }

  if (loading) return <Loading />

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Manage Hero Banners</h1>

      <GlassPanel className="mb-8">
        <h2 className="text-xl font-bold mb-4">{editId ? 'Edit Banner' : 'Create Banner'}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Banner Title" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.subtitle} onChange={e => setForm({ ...form, subtitle: e.target.value })} placeholder="Subtitle" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="url" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} placeholder="Background Image URL" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.entity_type} onChange={e => setForm({ ...form, entity_type: e.target.value })} placeholder="Entity Type (optional)" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.entity_id} onChange={e => setForm({ ...form, entity_id: e.target.value })} placeholder="Entity ID (optional)" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="number" value={form.sort_order} onChange={e => setForm({ ...form, sort_order: e.target.value })} placeholder="Sort Order" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
        </div>
        <label className="flex items-center gap-2 mt-3">
          <input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} className="rounded" />
          <span className="text-sm text-gray-300">Active</span>
        </label>
        <div className="flex gap-2 mt-3">
          <button onClick={save} className="px-4 py-2 rounded-lg bg-f1-red text-white font-medium hover:bg-f1-red/80">{editId ? 'Update' : 'Create'}</button>
          {editId && <button onClick={reset} className="px-4 py-2 rounded-lg glass text-gray-300">Cancel</button>}
        </div>
      </GlassPanel>

      {banners.length === 0 ? <EmptyState title="No banners" /> : (
        <div className="space-y-2">
          {banners.map(b => (
            <GlassPanel key={b.id}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{b.title}</p>
                  <p className="text-sm text-gray-400">Order: {b.sort_order} • {b.active ? 'Active' : 'Inactive'}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(b)} className="px-3 py-1.5 rounded-lg text-sm glass hover:bg-white/10">Edit</button>
                  <button onClick={() => remove(b.id)} className="px-3 py-1.5 rounded-lg text-sm bg-red-500/20 text-red-400 hover:bg-red-500/30">Delete</button>
                </div>
              </div>
            </GlassPanel>
          ))}
        </div>
      )}
    </div>
  )
}
