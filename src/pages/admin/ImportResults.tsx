import { useState } from 'react'
import ImportForm from '@/components/admin/ImportForm'
import GlassPanel from '@/components/ui/GlassPanel'
import { supabase } from '@/lib/supabase'

interface JolpicaResult {
  Driver?: {
    code?: string
    driverId?: string
    givenName?: string
    familyName?: string
    dateOfBirth?: string
    nationality?: string
    url?: string
  }
  Constructor?: {
    name?: string
    nationality?: string
    url?: string
  }
  grid?: string
  position?: string
  positionText?: string
  points?: string
  laps?: string
  Time?: {
    time?: string
  }
  status?: string
}

interface JolpicaRace {
  round: string
  raceName: string
  Results?: JolpicaResult[]
}

async function getOrCreateDriver(result: JolpicaResult) {
  const driverCode = result.Driver?.code || result.Driver?.driverId
  if (!driverCode) throw new Error('Result is missing driver code')

  const existing = await supabase
    .from('drivers')
    .select('id')
    .eq('code', driverCode)
    .maybeSingle()
  if (existing.error) throw new Error(`Could not load driver ${driverCode}: ${existing.error.message}`)
  if (existing.data) return existing.data

  const inserted = await supabase
    .from('drivers')
    .insert({
      code: driverCode,
      first_name: result.Driver?.givenName || driverCode,
      last_name: result.Driver?.familyName || driverCode,
      date_of_birth: result.Driver?.dateOfBirth || null,
      nationality: result.Driver?.nationality || null,
      url: result.Driver?.url || null,
    })
    .select('id')
    .single()
  if (inserted.error) throw new Error(`Could not create driver ${driverCode}: ${inserted.error.message}`)
  return inserted.data
}

async function getOrCreateConstructor(result: JolpicaResult) {
  const constructorName = result.Constructor?.name
  if (!constructorName) throw new Error('Result is missing constructor name')

  const existing = await supabase
    .from('constructors')
    .select('id')
    .eq('name', constructorName)
    .maybeSingle()
  if (existing.error) throw new Error(`Could not load constructor ${constructorName}: ${existing.error.message}`)
  if (existing.data) return existing.data

  const inserted = await supabase
    .from('constructors')
    .insert({
      name: constructorName,
      nationality: result.Constructor?.nationality || null,
      url: result.Constructor?.url || null,
    })
    .select('id')
    .single()
  if (inserted.error) throw new Error(`Could not create constructor ${constructorName}: ${inserted.error.message}`)
  return inserted.data
}

export default function ImportResults() {
  const [log, setLog] = useState<string[]>([])

  async function handleImport(year?: number) {
    if (!year) return
    setLog([])
    const { data: season, error: seasonError } = await supabase.from('seasons').select('id').eq('year', year).single()
    if (seasonError) throw new Error(`Could not load season ${year}: ${seasonError.message}`)
    if (!season) {
      setLog(prev => [...prev, `Season ${year} not found`])
      return
    }

    const res = await fetch(`https://api.jolpi.ca/ergast/f1/${year}/results.json?limit=1000`)
    if (!res.ok) throw new Error(`Jolpica request failed: ${res.status} ${res.statusText}`)
    const data = await res.json()
    const races = (data.MRData?.RaceTable?.Races || []) as JolpicaRace[]
    let insertedTotal = 0
    let existingTotal = 0
    let skippedTotal = 0

    for (const r of races) {
      const { data: race, error: raceError } = await supabase
        .from('races')
        .select('id')
        .eq('season_id', season.id)
        .eq('round', Number(r.round))
        .maybeSingle()
      if (raceError) throw new Error(`Could not load round ${r.round}: ${raceError.message}`)
      if (!race) {
        skippedTotal += r.Results?.length || 0
        setLog(prev => [...prev, `Skipped ${r.raceName}: race not found. Import races for ${year} first.`])
        continue
      }

      let raceInserted = 0
      let raceExisting = 0
      const raceSkipped = 0

      for (const resItem of r.Results || []) {
        const driver = await getOrCreateDriver(resItem)
        const constructor = await getOrCreateConstructor(resItem)

        const existing = await supabase
          .from('results')
          .select('id')
          .eq('race_id', race.id)
          .eq('driver_id', driver.id)
          .maybeSingle()
        if (existing.error) throw new Error(`Could not check existing result: ${existing.error.message}`)
        if (!existing.data) {
          const { error: insertError } = await supabase.from('results').insert({
            race_id: race.id,
            driver_id: driver.id,
            constructor_id: constructor.id,
            grid: resItem.grid != null ? Number(resItem.grid) : null,
            position: resItem.position != null ? Number(resItem.position) : null,
            position_text: resItem.positionText || null,
            points: Number(resItem.points) || 0,
            laps: resItem.laps ? Number(resItem.laps) : null,
            time: resItem.Time?.time || null,
            status: resItem.status || null,
          })
          if (insertError) {
            throw new Error(`Could not insert ${resItem.Driver?.familyName || resItem.Driver?.driverId || 'driver'} in ${r.raceName}: ${insertError.message}`)
          }
          raceInserted += 1
        } else {
          raceExisting += 1
        }
      }
      insertedTotal += raceInserted
      existingTotal += raceExisting
      skippedTotal += raceSkipped
      setLog(prev => [...prev, `${r.raceName}: inserted ${raceInserted}, already existed ${raceExisting}, skipped ${raceSkipped}`])
    }

    if (insertedTotal === 0 && existingTotal === 0) {
      throw new Error(`No results were inserted. Skipped ${skippedTotal}. Check the import log for missing races, drivers, constructors, or RLS errors.`)
    }

    setLog(prev => [...prev, `Done: inserted ${insertedTotal}, already existed ${existingTotal}, skipped ${skippedTotal}`])
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Import Results</h1>
      <ImportForm
        title="Import from Jolpica API"
        description="Import all race results, qualifying, and sprint results for a season."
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
