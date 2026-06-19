import { useState } from 'react'
import ImportForm from '@/components/admin/ImportForm'
import GlassPanel from '@/components/ui/GlassPanel'
import { supabase } from '@/lib/supabase'

export default function ImportConstructors() {
  const [log, setLog] = useState<string[]>([])

  async function handleImport(year?: number) {
    if (!year) return
    setLog([])
    const res = await fetch(`https://api.jolpi.ca/ergast/f1/${year}/constructors.json?limit=100`)
    const data = await res.json()
    const constructors = data.MRData.ConstructorTable.Constructors

    for (const c of constructors) {
      const existing = await supabase.from('constructors').select('id').eq('name', c.name).maybeSingle()
      if (!existing.data) {
        await supabase.from('constructors').insert({
          name: c.name,
          nationality: c.nationality || null,
          url: c.url || null,
        })
        setLog(prev => [...prev, `Imported: ${c.name}`])
      } else {
        setLog(prev => [...prev, `Skipped: ${c.name} (exists)`])
      }
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Import Constructors</h1>
      <ImportForm
        title="Import from Jolpica API"
        description="Import constructors from a specific season."
        onImport={handleImport}
      />
      {log.length > 0 && (
        <GlassPanel className="mt-6">
          <h3 className="font-semibold mb-2">Import Log</h3>
          <div className="max-h-60 overflow-y-auto space-y-1">
            {log.map((entry, i) => (
              <p key={i} className="text-sm text-gray-400">{entry}</p>
            ))}
          </div>
        </GlassPanel>
      )}
    </div>
  )
}
