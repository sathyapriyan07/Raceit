import { useState } from 'react'
import ImportForm from '@/components/admin/ImportForm'
import GlassPanel from '@/components/ui/GlassPanel'
import { supabase } from '@/lib/supabase'

export default function ImportSeasons() {
  const [log, setLog] = useState<string[]>([])

  async function handleImport() {
    setLog([])
    const res = await fetch('https://api.jolpi.ca/ergast/f1/seasons.json?limit=100')
    const data = await res.json()
    const seasons = data.MRData.SeasonTable.Seasons

    for (const s of seasons) {
      const existing = await supabase.from('seasons').select('id').eq('year', Number(s.season)).maybeSingle()
      if (!existing.data) {
        await supabase.from('seasons').insert({ year: Number(s.season), url: s.url || null })
        setLog(prev => [...prev, `Imported season ${s.season}`])
      } else {
        setLog(prev => [...prev, `Skipped season ${s.season} (exists)`])
      }
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Import Seasons</h1>
      <ImportForm
        title="Import from Jolpica API"
        description="Import all F1 seasons from the Ergast-compatible API."
        onImport={handleImport}
        showYear={false}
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
