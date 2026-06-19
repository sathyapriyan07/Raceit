import { useState } from 'react'
import GlassPanel from '@/components/ui/GlassPanel'

interface ImportFormProps {
  title: string
  description: string
  onImport: (year?: number) => Promise<void>
  showYear?: boolean
}

export default function ImportForm({ title, description, onImport, showYear = true }: ImportFormProps) {
  const [year, setYear] = useState(new Date().getFullYear())
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function handleImport() {
    setLoading(true)
    setMessage('')
    try {
      await onImport(showYear ? year : undefined)
      setMessage('Import completed successfully!')
    } catch (err) {
      setMessage(`Error: ${err instanceof Error ? err.message : 'Import failed'}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <GlassPanel>
      <h2 className="text-xl font-bold mb-2">{title}</h2>
      <p className="text-gray-400 mb-6">{description}</p>

      {showYear && (
        <div className="mb-4">
          <label className="block text-sm text-gray-400 mb-1">Year</label>
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="w-full max-w-xs px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-f1-red/50"
          />
        </div>
      )}

      <button
        onClick={handleImport}
        disabled={loading}
        className="px-6 py-2.5 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Importing...' : 'Start Import'}
      </button>

      {message && (
        <p className={`mt-4 text-sm ${message.startsWith('Error') ? 'text-f1-red' : 'text-green-400'}`}>
          {message}
        </p>
      )}
    </GlassPanel>
  )
}
