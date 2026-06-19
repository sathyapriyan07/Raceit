import { Link } from 'react-router-dom'

interface PodiumItem {
  position: number
  driver_id?: string
  constructor_id?: string
  name: string
  teamName?: string
  points: number
}

interface PodiumProps {
  items: PodiumItem[]
  type: 'drivers' | 'constructors'
}

const COLORS = ['#ffd700', '#c0c0c0', '#cd7f32']
const POS_CLASSES = ['text-f1-gold', 'text-f1-silver', 'text-f1-bronze']

export default function Podium({ items, type }: PodiumProps) {
  return (
    <div className="flex items-end justify-center gap-3 py-4 md:gap-6 md:py-6">
      {[1, 0, 2].map(idx => {
        const item = items[idx]
        if (!item) return <div key={idx} className="w-28 md:w-36" />
        const isWinner = item.position === 1
        const linkTo = type === 'drivers' ? `/drivers/${item.driver_id}` : `/teams/${item.constructor_id}`

        return (
          <Link
            key={item.position}
            to={linkTo || '#'}
            className={`flex w-28 flex-col items-center rounded-xl p-2 transition-colors hover:bg-white/[0.04] md:w-36 ${
              isWinner ? '-mt-6 md:-mt-8' : ''
            }`}
          >
            <div className={`text-sm font-bold ${POS_CLASSES[item.position - 1]} mb-2`}>
              #{item.position}
            </div>
            <div
              className="mb-2 flex h-16 w-16 items-center justify-center rounded-full md:h-20 md:w-20"
              style={{ backgroundColor: `${COLORS[item.position - 1]}33` }}
            >
              <span className={`text-2xl md:text-3xl font-bold ${item.position === 1 ? 'text-f1-gold' : item.position === 2 ? 'text-gray-300' : 'text-f1-bronze'}`}>
                {item.position}
              </span>
            </div>
            <p className="line-clamp-2 text-center text-sm font-semibold leading-tight text-white transition-colors hover:text-f1-red md:text-base">
              {item.name}
            </p>
            {item.teamName && (
              <p className="mt-0.5 truncate text-xs text-gray-500">{item.teamName}</p>
            )}
            <div className="mt-2 flex items-baseline gap-1 rounded-full bg-white/[0.04] px-2.5 py-1">
              <span className="text-lg font-bold leading-none">{item.points}</span>
              <span className="text-xs text-gray-500">pts</span>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
