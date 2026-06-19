import { Link } from 'react-router-dom'

interface DriverStandingRow {
  id: string
  driver_id: string
  driver_name: string
  constructor_name?: string
  points: number
  position: number | null
  wins?: number
}

interface ConstructorStandingRow {
  id: string
  constructor_id: string
  constructor_name: string
  points: number
  position: number | null
  wins?: number
}

interface StandingsTableProps {
  type: 'drivers' | 'constructors'
  data: DriverStandingRow[] | ConstructorStandingRow[]
}

function getPositionClass(position: number): string {
  if (position === 1) return 'text-f1-gold'
  if (position === 2) return 'text-f1-silver'
  if (position === 3) return 'text-f1-bronze'
  return 'text-gray-400'
}

function getRowClass(position: number): string {
  if (position === 1) return 'bg-gradient-to-r from-yellow-500/5 to-transparent'
  if (position === 2) return 'bg-gradient-to-r from-gray-300/5 to-transparent'
  if (position === 3) return 'bg-gradient-to-r from-orange-500/5 to-transparent'
  return ''
}

export default function StandingsTable({ type, data }: StandingsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/10 text-gray-500 text-xs uppercase tracking-wider">
            <th className="text-left py-3 px-2 w-12">Pos</th>
            <th className="text-left py-3 px-2">{type === 'drivers' ? 'Driver' : 'Team'}</th>
            {type === 'drivers' && <th className="text-left py-3 px-2 hidden sm:table-cell">Team</th>}
            <th className="text-right py-3 px-2">Pts</th>
            <th className="text-right py-3 px-2 hidden sm:table-cell">Wins</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => {
            const pos = row.position || i + 1
            const dRow = row as DriverStandingRow
            const cRow = row as ConstructorStandingRow
            return (
              <tr
                key={row.id}
                className={`border-b border-white/5 hover:bg-white/[0.03] transition-colors ${getRowClass(pos)}`}
              >
                <td className={`py-3 px-2 font-bold ${getPositionClass(pos)}`}>
                  {pos}
                </td>
                <td className="py-3 px-2">
                  {type === 'drivers' ? (
                    <Link to={`/drivers/${dRow.driver_id}`} className="font-medium text-white hover:text-f1-red transition-colors">
                      {dRow.driver_name}
                    </Link>
                  ) : (
                    <Link to={`/teams/${cRow.constructor_id}`} className="font-medium text-white hover:text-f1-red transition-colors">
                      {cRow.constructor_name}
                    </Link>
                  )}
                </td>
                {type === 'drivers' && (
                  <td className="py-3 px-2 text-gray-400 hidden sm:table-cell">
                    {dRow.constructor_name || '-'}
                  </td>
                )}
                <td className="py-3 px-2 text-right font-semibold text-white">
                  {row.points}
                </td>
                <td className="py-3 px-2 text-right text-gray-400 hidden sm:table-cell">
                  {row.wins ?? '-'}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
