import { useState } from 'react'
import ImportForm from '@/components/admin/ImportForm'
import GlassPanel from '@/components/ui/GlassPanel'
import { supabase } from '@/lib/supabase'

export default function ImportDrivers() {
  const [log, setLog] = useState<string[]>([])

  async function handleImport(year?: number) {
    if (!year) return
    setLog([])
    const res = await fetch(`https://api.jolpi.ca/ergast/f1/${year}/drivers.json?limit=100`)
    const data = await res.json()
    const drivers = data.MRData.DriverTable.Drivers

    for (const d of drivers) {
      const existing = await supabase.from('drivers').select('id').eq('code', d.code || d.driverId).maybeSingle()
      if (!existing.data) {
        await supabase.from('drivers').insert({
          code: d.code || d.driverId,
          first_name: d.givenName,
          last_name: d.familyName,
          date_of_birth: d.dateOfBirth || null,
          nationality: d.nationality || null,
          url: d.url || null,
        })
        setLog(prev => [...prev, `Imported: ${d.givenName} ${d.familyName}`])
      } else {
        setLog(prev => [...prev, `Skipped: ${d.givenName} ${d.familyName} (exists)`])
      }
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Import Drivers</h1>
      <ImportForm
        title="Import from Jolpica API"
        description="Import drivers from a specific season."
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
