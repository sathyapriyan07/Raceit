import { useState } from 'react'
import ImportForm from '@/components/admin/ImportForm'
import GlassPanel from '@/components/ui/GlassPanel'
import { supabase } from '@/lib/supabase'

export default function ImportStandings() {
  const [log, setLog] = useState<string[]>([])

  async function handleImport(year?: number) {
    if (!year) return
    setLog([])
    const { data: season } = await supabase.from('seasons').select('id').eq('year', year).single()
    if (!season) {
      setLog(prev => [...prev, `Season ${year} not found. Import seasons first.`])
      return
    }

    // --- Driver Standings ---
    const driverRes = await fetch(`https://api.jolpi.ca/ergast/f1/${year}/driverStandings.json`)
    const driverData = await driverRes.json()
    const driverList = driverData.MRData.StandingsTable.StandingsLists[0]
    if (driverList) {
      const round = Number(driverList.round)
      const { data: race } = await supabase.from('races').select('id').eq('season_id', season.id).eq('round', round).maybeSingle()

      for (const ds of driverList.DriverStandings || []) {
        const { data: driver } = await supabase.from('drivers').select('id').eq('code', ds.Driver.code || ds.Driver.driverId).maybeSingle()
        if (!driver) continue
        const constructorName = ds.Constructors?.[0]?.name
        const { data: constructor } = constructorName
          ? await supabase.from('constructors').select('id').eq('name', constructorName).maybeSingle()
          : { data: null }

        const existing = race
          ? await supabase.from('driver_standings').select('id').eq('race_id', race.id).eq('driver_id', driver.id).maybeSingle()
          : { data: null }

        if (!existing.data) {
          const record: any = {
            driver_id: driver.id,
            constructor_id: constructor?.id || null,
            points: Number(ds.points) || 0,
            position: ds.position != null ? Number(ds.position) : null,
            wins: Number(ds.wins) || 0,
          }
          if (race) record.race_id = race.id
          await supabase.from('driver_standings').insert(record)
        }
      }
      setLog(prev => [...prev, `Imported ${driverList.DriverStandings?.length || 0} driver standings`])
    }

    // --- Constructor Standings ---
    const constructorRes = await fetch(`https://api.jolpi.ca/ergast/f1/${year}/constructorStandings.json`)
    const constructorData = await constructorRes.json()
    const constructorList = constructorData.MRData.StandingsTable.StandingsLists[0]
    if (constructorList) {
      const round = Number(constructorList.round)
      const { data: race } = await supabase.from('races').select('id').eq('season_id', season.id).eq('round', round).maybeSingle()

      for (const cs of constructorList.ConstructorStandings || []) {
        const { data: constructor } = await supabase.from('constructors').select('id').eq('name', cs.Constructor.name).maybeSingle()
        if (!constructor) continue

        const existing = race
          ? await supabase.from('constructor_standings').select('id').eq('race_id', race.id).eq('constructor_id', constructor.id).maybeSingle()
          : { data: null }

        if (!existing.data) {
          const record: any = {
            constructor_id: constructor.id,
            points: Number(cs.points) || 0,
            position: cs.position != null ? Number(cs.position) : null,
            wins: Number(cs.wins) || 0,
          }
          if (race) record.race_id = race.id
          await supabase.from('constructor_standings').insert(record)
        }
      }
      setLog(prev => [...prev, `Imported ${constructorList.ConstructorStandings?.length || 0} constructor standings`])
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Import Standings</h1>
      <ImportForm
        title="Import from Jolpica API"
        description="Import driver and constructor standings for a season."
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
