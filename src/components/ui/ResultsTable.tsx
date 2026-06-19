import { Link } from 'react-router-dom'

interface ResultRow {
  position: number | null
  position_text: string | null
  driver_id: string
  driver_name: string
  constructor_id: string
  constructor_name: string
  points: number
  time: string | null
  status: string | null
  laps: number | null
  grid: number | null
}

interface ResultsTableProps {
  results: ResultRow[]
}

function getPositionClass(position: number | null): string {
  if (!position) return 'text-gray-400'
  if (position === 1) return 'text-f1-gold'
  if (position === 2) return 'text-f1-silver'
  if (position === 3) return 'text-f1-bronze'
  return 'text-gray-400'
}

function getRowClass(position: number | null): string {
  if (!position) return ''
  if (position === 1) return 'bg-gradient-to-r from-yellow-500/5 to-transparent'
  if (position === 2) return 'bg-gradient-to-r from-gray-300/5 to-transparent'
  if (position === 3) return 'bg-gradient-to-r from-orange-500/5 to-transparent'
  return ''
}

export default function ResultsTable({ results }: ResultsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/10 text-gray-500 text-xs uppercase tracking-wider">
            <th className="text-left py-3 px-2 w-12">Pos</th>
            <th className="text-left py-3 px-2">Driver</th>
            <th className="text-left py-3 px-2 hidden sm:table-cell">Team</th>
            <th className="text-right py-3 px-2">Pts</th>
            <th className="text-right py-3 px-2 hidden md:table-cell">Time</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r, i) => {
            const pos = r.position || i + 1
            return (
              <tr
                key={`${r.driver_id}-${pos}`}
                className={`border-b border-white/5 hover:bg-white/[0.03] transition-colors ${getRowClass(r.position)}`}
              >
                <td className={`py-3 px-2 font-bold ${getPositionClass(r.position)}`}>
                  {r.position_text || pos}
                </td>
                <td className="py-3 px-2">
                  <Link to={`/drivers/${r.driver_id}`} className="font-medium text-white hover:text-f1-red transition-colors">
                    {r.driver_name}
                  </Link>
                </td>
                <td className="py-3 px-2 text-gray-400 hidden sm:table-cell">
                  <Link to={`/teams/${r.constructor_id}`} className="hover:text-f1-red transition-colors">
                    {r.constructor_name}
                  </Link>
                </td>
                <td className="py-3 px-2 text-right font-semibold text-white">{r.points}</td>
                <td className="py-3 px-2 text-right text-gray-400 hidden md:table-cell">
                  {r.time || r.status || '-'}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
