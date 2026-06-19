import { useState, useEffect } from 'react'
import GlassPanel from '@/components/ui/GlassPanel'
import Loading from '@/components/ui/Loading'
import EmptyState from '@/components/ui/EmptyState'
import { supabase } from '@/lib/supabase'
import type { FeaturedContent } from '@/lib/types'

export default function ManageFeatured() {
  const [items, setItems] = useState<FeaturedContent[]>([])
  const [loading, setLoading] = useState(true)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ entity_type: 'driver', entity_id: '', title: '', subtitle: '', image_url: '', sort_order: '0', active: true })

  useEffect(() => { load() }, [])

  async function load() {
    const { data } = await supabase.from('featured_content').select('*').order('sort_order')
    setItems(data || []); setLoading(false)
  }

  async function save() {
    const data = {
      entity_type: form.entity_type, entity_id: form.entity_id, title: form.title,
      subtitle: form.subtitle || null, image_url: form.image_url || null,
      sort_order: Number(form.sort_order), active: form.active,
    }
    if (editId) { await supabase.from('featured_content').update(data).eq('id', editId) }
    else { await supabase.from('featured_content').insert(data) }
    reset(); load()
  }

  async function remove(id: string) {
    await supabase.from('featured_content').delete().eq('id', id); load()
  }

  function startEdit(item: FeaturedContent) {
    setEditId(item.id)
    setForm({
      entity_type: item.entity_type, entity_id: item.entity_id, title: item.title,
      subtitle: item.subtitle || '', image_url: item.image_url || '',
      sort_order: String(item.sort_order), active: item.active,
    })
  }

  function reset() {
    setEditId(null)
    setForm({ entity_type: 'driver', entity_id: '', title: '', subtitle: '', image_url: '', sort_order: '0', active: true })
  }

  if (loading) return <Loading />

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Manage Featured Content</h1>

      <GlassPanel className="mb-8">
        <h2 className="text-xl font-bold mb-4">{editId ? 'Edit' : 'Add Featured Content'}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <select value={form.entity_type} onChange={e => setForm({ ...form, entity_type: e.target.value })} className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50">
            <option value="driver" className="bg-f1-dark">Driver</option>
            <option value="constructor" className="bg-f1-dark">Constructor</option>
            <option value="circuit" className="bg-f1-dark">Circuit</option>
            <option value="race" className="bg-f1-dark">Race</option>
          </select>
          <input type="text" value={form.entity_id} onChange={e => setForm({ ...form, entity_id: e.target.value })} placeholder="Entity ID (UUID)" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Title" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="text" value={form.subtitle} onChange={e => setForm({ ...form, subtitle: e.target.value })} placeholder="Subtitle" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
          <input type="url" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} placeholder="Image URL" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50" />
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

      {items.length === 0 ? <EmptyState title="No featured content" /> : (
        <div className="space-y-2">
          {items.map(item => (
            <GlassPanel key={item.id}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{item.title}</p>
                  <p className="text-sm text-gray-400">{item.entity_type} • Order: {item.sort_order} • {item.active ? 'Active' : 'Inactive'}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(item)} className="px-3 py-1.5 rounded-lg text-sm glass hover:bg-white/10">Edit</button>
                  <button onClick={() => remove(item.id)} className="px-3 py-1.5 rounded-lg text-sm bg-red-500/20 text-red-400 hover:bg-red-500/30">Delete</button>
                </div>
              </div>
            </GlassPanel>
          ))}
        </div>
      )}
    </div>
  )
}
