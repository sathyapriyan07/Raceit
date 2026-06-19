import { useState } from 'react'
import ImportForm from '@/components/admin/ImportForm'
import GlassPanel from '@/components/ui/GlassPanel'
import { supabase } from '@/lib/supabase'

export default function ImportSprintResults() {
  const [log, setLog] = useState<string[]>([])

  async function handleImport(year?: number) {
    if (!year) return
    setLog([])
    const { data: season } = await supabase.from('seasons').select('id').eq('year', year).single()
    if (!season) {
      setLog(prev => [...prev, `Season ${year} not found. Import seasons first.`])
      return
    }

    const res = await fetch(`https://api.jolpi.ca/ergast/f1/${year}/sprint.json?limit=1000`)
    const data = await res.json()
    const races = data.MRData.RaceTable.Races

    for (const r of races) {
      const { data: race } = await supabase.from('races').select('id').eq('season_id', season.id).eq('round', Number(r.round)).single()
      if (!race) continue

      for (const s of r.SprintResults || []) {
        const { data: driver } = await supabase.from('drivers').select('id').eq('code', s.Driver.code || s.Driver.driverId).maybeSingle()
        const { data: constructor } = await supabase.from('constructors').select('id').eq('name', s.Constructor.name).maybeSingle()
        if (!driver || !constructor) continue

        const existing = await supabase.from('sprint_results').select('id').eq('race_id', race.id).eq('driver_id', driver.id).maybeSingle()
        if (!existing.data) {
          await supabase.from('sprint_results').insert({
            race_id: race.id,
            driver_id: driver.id,
            constructor_id: constructor.id,
            grid: s.grid != null ? Number(s.grid) : null,
            position: s.position != null ? Number(s.position) : null,
            position_text: s.positionText || null,
            points: Number(s.points) || 0,
            laps: s.laps ? Number(s.laps) : null,
            time: s.Time?.time || null,
            status: s.status || null,
          })
        }
      }
      setLog(prev => [...prev, `Imported sprint results for ${r.raceName}`])
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Import Sprint Results</h1>
      <ImportForm
        title="Import from Jolpica API"
        description="Import sprint race results for a season."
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
