import { Link } from 'react-router-dom'
import { getFlag } from '@/lib/constants'

interface F1RaceCardProps {
  id: string
  round: number
  name: string
  circuitName?: string
  country?: string | null
  date: string
  seasonYear?: number
}

export default function F1RaceCard({ id, round, name, circuitName, country, date, seasonYear }: F1RaceCardProps) {
  const flag = getFlag(country || null)
  const dateObj = new Date(date)
  const day = dateObj.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })

  return (
    <Link
      to={`/races/${id}`}
      className="group block glass rounded-xl overflow-hidden hover:bg-white/[0.08] transition-all duration-300 hover:-translate-y-1"
    >
      <div className="flex items-center gap-4 p-4">
        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-f1-red flex items-center justify-center">
          <span className="text-white font-bold text-lg">{round}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            {flag && <span className="text-lg">{flag}</span>}
            <h3 className="font-bold text-white truncate group-hover:text-f1-red transition-colors">
              {name}
            </h3>
          </div>
          {circuitName && (
            <p className="text-sm text-gray-400 truncate">{circuitName}</p>
          )}
          <p className="text-xs text-gray-500 mt-0.5">{day}</p>
        </div>
        <svg className="w-5 h-5 text-gray-500 group-hover:text-f1-red transition-colors flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  )
}
