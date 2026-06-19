import { useState } from 'react'
import ImportForm from '@/components/admin/ImportForm'
import GlassPanel from '@/components/ui/GlassPanel'
import { supabase } from '@/lib/supabase'

const DEFAULT_SESSIONS = ['Practice 1', 'Practice 2', 'Practice 3', 'Qualifying', 'Race']

export default function ImportWeekendSchedule() {
  const [log, setLog] = useState<string[]>([])

  async function handleImport(year?: number) {
    if (!year) return
    setLog([])
    const { data: season } = await supabase.from('seasons').select('id').eq('year', year).single()
    if (!season) {
      setLog(prev => [...prev, `Season ${year} not found. Import seasons first.`])
      return
    }

    const { data: races } = await supabase.from('races').select('id, name, date').eq('season_id', season.id).order('round')
    if (!races) {
      setLog(prev => [...prev, 'No races found for this season.'])
      return
    }

    for (const race of races) {
      let count = 0
      for (const session of DEFAULT_SESSIONS) {
        const existing = await supabase.from('weekend_schedule').select('id').eq('race_id', race.id).eq('session_name', session).maybeSingle()
        if (!existing.data) {
          await supabase.from('weekend_schedule').insert({
            race_id: race.id,
            session_name: session,
            date: race.date,
            time: null,
          })
          count++
        }
      }
      setLog(prev => [...prev, `${race.name}: ${count} sessions created`])
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Import Weekend Schedule</h1>
      <ImportForm
        title="Generate from Race Data"
        description="Generate standard weekend schedule sessions (Practice 1-3, Qualifying, Race) for each race in a season."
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
