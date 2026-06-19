import { useState } from 'react'
import ImportForm from '@/components/admin/ImportForm'
import GlassPanel from '@/components/ui/GlassPanel'
import { supabase } from '@/lib/supabase'

export default function ImportCircuits() {
  const [log, setLog] = useState<string[]>([])

  async function handleImport() {
    setLog([])
    const res = await fetch('https://api.jolpi.ca/ergast/f1/circuits.json?limit=100')
    const data = await res.json()
    const circuits = data.MRData.CircuitTable.Circuits

    for (const c of circuits) {
      const existing = await supabase.from('circuits').select('id').eq('name', c.circuitName).maybeSingle()
      if (!existing.data) {
        const loc = c.Location
        await supabase.from('circuits').insert({
          name: c.circuitName,
          location: loc?.locality || null,
          country: loc?.country || null,
          lat: loc?.lat ? Number(loc.lat) : null,
          lng: loc?.long ? Number(loc.long) : null,
          url: c.url || null,
        })
        setLog(prev => [...prev, `Imported: ${c.circuitName}`])
      } else {
        setLog(prev => [...prev, `Skipped: ${c.circuitName} (exists)`])
      }
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Import Circuits</h1>
      <ImportForm
        title="Import from Jolpica API"
        description="Import all F1 circuits."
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
