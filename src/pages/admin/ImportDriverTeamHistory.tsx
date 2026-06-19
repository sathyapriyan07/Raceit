import { useState } from 'react'
import ImportForm from '@/components/admin/ImportForm'
import GlassPanel from '@/components/ui/GlassPanel'
import { supabase } from '@/lib/supabase'

export default function ImportDriverTeamHistory() {
  const [log, setLog] = useState<string[]>([])

  async function handleImport(year?: number) {
    if (!year) return
    setLog([])
    const { data: season } = await supabase.from('seasons').select('id').eq('year', year).single()
    if (!season) {
      setLog(prev => [...prev, `Season ${year} not found. Import seasons first.`])
      return
    }

    const res = await fetch(`https://api.jolpi.ca/ergast/f1/${year}/results.json?limit=1000`)
    const data = await res.json()
    const races = data.MRData.RaceTable.Races

    const seen = new Set<string>()

    for (const r of races) {
      const { data: race } = await supabase.from('races').select('id').eq('season_id', season.id).eq('round', Number(r.round)).single()
      if (!race) continue

      for (const resItem of r.Results || []) {
        const { data: driver } = await supabase.from('drivers').select('id').eq('code', resItem.Driver.code || resItem.Driver.driverId).maybeSingle()
        const { data: constructor } = await supabase.from('constructors').select('id').eq('name', resItem.Constructor.name).maybeSingle()
        if (!driver || !constructor) continue

        const key = `${driver.id}-${constructor.id}-${season.id}`
        if (seen.has(key)) continue
        seen.add(key)

        const existing = await supabase.from('driver_team_history').select('id')
          .eq('driver_id', driver.id)
          .eq('constructor_id', constructor.id)
          .eq('season_id', season.id)
          .maybeSingle()

        if (!existing.data) {
          await supabase.from('driver_team_history').insert({
            driver_id: driver.id,
            constructor_id: constructor.id,
            season_id: season.id,
          })
        }
      }
      setLog(prev => [...prev, `Processed ${r.raceName}`])
    }

    setLog(prev => [...prev, `Imported ${seen.size} driver-team-season combinations`])
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Import Driver Team History</h1>
      <ImportForm
        title="Import from Jolpica API"
        description="Import driver-team associations for each season based on race results."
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
