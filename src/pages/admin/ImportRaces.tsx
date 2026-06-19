import { useState } from 'react'
import ImportForm from '@/components/admin/ImportForm'
import GlassPanel from '@/components/ui/GlassPanel'
import { supabase } from '@/lib/supabase'

export default function ImportRaces() {
  const [log, setLog] = useState<string[]>([])

  async function handleImport(year?: number) {
    if (!year) return
    setLog([])
    const { data: season } = await supabase.from('seasons').select('id').eq('year', year).single()
    if (!season) {
      setLog(prev => [...prev, `Season ${year} not found. Import seasons first.`])
      return
    }

    const res = await fetch(`https://api.jolpi.ca/ergast/f1/${year}.json`)
    const data = await res.json()
    const races = data.MRData.RaceTable.Races

    for (const r of races) {
      let circuitId = null
      if (r.Circuit) {
        const { data: circuit } = await supabase.from('circuits').select('id').eq('name', r.Circuit.circuitName).maybeSingle()
        circuitId = circuit?.id || null
      }

      const existing = await supabase.from('races').select('id').eq('season_id', season.id).eq('round', Number(r.round)).maybeSingle()
      if (!existing.data) {
        await supabase.from('races').insert({
          season_id: season.id,
          round: Number(r.round),
          name: r.raceName,
          date: r.date,
          time: r.time || null,
          url: r.url || null,
          circuit_id: circuitId,
        })
        setLog(prev => [...prev, `Imported: ${r.raceName}`])
      } else {
        setLog(prev => [...prev, `Skipped: ${r.raceName} (exists)`])
      }
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Import Races</h1>
      <ImportForm
        title="Import from Jolpica API"
        description="Import all races for a specific season."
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
