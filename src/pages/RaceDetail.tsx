import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import GlassPanel from '@/components/ui/GlassPanel'
import ResultsTable from '@/components/ui/ResultsTable'
import StatCard from '@/components/ui/StatCard'
import { PageSkeleton } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import { getRace, getResults, getQualifying, getSprintResults, getWeekendSchedule } from '@/lib/api'
import type { RaceWithRelations, ResultWithRelations, QualifyingWithRelations, SprintResultWithRelations, WeekendSchedule } from '@/lib/types'
import { formatDate, getPositionColor } from '@/lib/utils'

export default function RaceDetail() {
  const { id } = useParams<{ id: string }>()
  const [race, setRace] = useState<RaceWithRelations | null>(null)
  const [results, setResults] = useState<ResultWithRelations[]>([])
  const [qualifying, setQualifying] = useState<QualifyingWithRelations[]>([])
  const [sprint, setSprint] = useState<SprintResultWithRelations[]>([])
  const [schedule, setSchedule] = useState<WeekendSchedule[]>([])
  const [tab, setTab] = useState<'results' | 'qualifying' | 'sprint' | 'schedule'>('results')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    async function load() {
      try {
        const [r, res, q, s, sch] = await Promise.all([
          getRace(id!),
          getResults(id!),
          getQualifying(id!),
          getSprintResults(id!),
          getWeekendSchedule(id!),
        ])
        setRace(r)
        setResults(res)
        setQualifying(q)
        setSprint(s)
        setSchedule(sch)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return <PageSkeleton />
  if (!race) return <EmptyState title="Race not found" />

  const tabs = [
    { key: 'results' as const, label: 'Results', count: results.length },
    { key: 'qualifying' as const, label: 'Qualifying', count: qualifying.length },
    ...(sprint.length ? [{ key: 'sprint' as const, label: 'Sprint', count: sprint.length }] : []),
    { key: 'schedule' as const, label: 'Schedule', count: schedule.length },
  ]

  const winner = results.find(r => r.position === 1)

  return (
    <div>
      {/* Cinematic Hero */}
      <section className="relative h-[70vh] md:h-[80vh] overflow-hidden">
        {race.circuit?.image_url ? (
          <img src={race.circuit.image_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 image-placeholder" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/30 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 lg:p-16 max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <p className="text-xs text-f1-red font-semibold uppercase tracking-[0.15em] mb-2">
              {race.season ? `Round ${race.round} · ${race.season.year}` : `Round ${race.round}`}
            </p>
            <h1 className="text-4xl md:text-7xl font-bold tracking-tight leading-[1.05] mb-3">
              {race.name}
            </h1>
            <p className="text-lg text-gray-400">{race.circuit?.name}, {race.circuit?.country}</p>
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          <StatCard label="Date" value={formatDate(race.date)} />
          <StatCard label="Circuit" value={race.circuit?.name || '-'} />
          <StatCard label="Location" value={race.circuit?.country || '-'} />
          <StatCard label="Winner" value={winner ? `${winner.driver?.first_name} ${winner.driver?.last_name}` : 'TBD'} color={winner ? 'text-f1-gold' : 'text-gray-500'} />
        </div>

        {/* Circuit Link */}
        {race.circuit && (
          <Link to={`/circuits/${race.circuit_id}`}>
            <GlassPanel hover className="mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
                  <svg className="w-6 h-6 text-f1-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Circuit Info</p>
                  <p className="font-semibold">{race.circuit.name}</p>
                  <p className="text-sm text-gray-500">{race.circuit.location}, {race.circuit.country}</p>
                </div>
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </GlassPanel>
          </Link>
        )}

        {/* Tabs */}
        <div className="flex gap-1 mb-8 border-b border-white/10 overflow-x-auto">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`relative px-5 py-3 text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors ${
                tab === t.key ? 'text-f1-red' : 'text-gray-500 hover:text-white'
              }`}
            >
              {t.label}
              <span className="ml-1.5 text-xs opacity-60">({t.count})</span>
              {tab === t.key && (
                <motion.span layoutId="race-tab" className="absolute bottom-0 left-2 right-2 h-0.5 bg-f1-red rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Schedule */}
        {tab === 'schedule' && (
          <div className="space-y-2">
            {schedule.length === 0 ? (
              <EmptyState title="No schedule data" />
            ) : (
              schedule.map(s => (
                <GlassPanel key={s.id}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-f1-red" />
                      <p className="font-medium">{s.session_name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-400">{formatDate(s.date)}</p>
                    </div>
                  </div>
                </GlassPanel>
              ))
            )}
          </div>
        )}

        {/* Results */}
        {tab === 'results' && (
          results.length === 0 ? (
            <EmptyState title="No results yet" />
          ) : (
            <div className="glass rounded-2xl overflow-hidden">
              <ResultsTable
                results={results.map(r => ({
                  position: r.position,
                  position_text: r.position_text,
                  driver_id: r.driver_id,
                  driver_name: `${r.driver?.first_name} ${r.driver?.last_name}`,
                  constructor_id: r.constructor_id,
                  constructor_name: r.constructor?.name || '',
                  points: r.points,
                  time: r.time,
                  status: r.status,
                  laps: r.laps,
                  grid: r.grid,
                }))}
              />
            </div>
          )
        )}

        {/* Qualifying */}
        {tab === 'qualifying' && (
          <div className="glass rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="text-left py-3 px-2 w-12">Pos</th>
                  <th className="text-left py-3 px-2">Driver</th>
                  <th className="text-left py-3 px-2 hidden sm:table-cell">Team</th>
                  <th className="text-right py-3 px-2">Q1</th>
                  <th className="text-right py-3 px-2">Q2</th>
                  <th className="text-right py-3 px-2">Q3</th>
                </tr>
              </thead>
              <tbody>
                {qualifying.length === 0 ? (
                  <tr><td colSpan={6} className="py-8 text-center text-gray-500">No qualifying data</td></tr>
                ) : (
                  qualifying.map(q => (
                    <tr key={q.id} className="border-b border-white/5 hover:bg-white/[0.03] transition-colors">
                      <td className={`py-3 px-2 font-bold ${getPositionColor(q.position)}`}>{q.position}</td>
                      <td className="py-3 px-2">
                        <Link to={`/drivers/${q.driver_id}`} className="font-medium text-white hover:text-f1-red transition-colors">
                          {q.driver?.first_name} {q.driver?.last_name}
                        </Link>
                      </td>
                      <td className="py-3 px-2 text-gray-400 hidden sm:table-cell">
                        <Link to={`/teams/${q.constructor_id}`} className="hover:text-f1-red transition-colors">
                          {q.constructor?.name}
                        </Link>
                      </td>
                      <td className="py-3 px-2 text-right text-gray-400 font-mono text-xs">{q.q1 || '-'}</td>
                      <td className="py-3 px-2 text-right text-gray-400 font-mono text-xs">{q.q2 || '-'}</td>
                      <td className="py-3 px-2 text-right text-gray-400 font-mono text-xs">{q.q3 || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Sprint */}
        {tab === 'sprint' && (
          sprint.length === 0 ? (
            <EmptyState title="No sprint data" />
          ) : (
            <div className="glass rounded-2xl overflow-hidden">
              <ResultsTable
                results={sprint.map(s => ({
                  position: s.position,
                  position_text: s.position_text,
                  driver_id: s.driver_id,
                  driver_name: `${s.driver?.first_name} ${s.driver?.last_name}`,
                  constructor_id: s.constructor_id,
                  constructor_name: s.constructor?.name || '',
                  points: s.points,
                  time: s.time,
                  status: s.status,
                  laps: s.laps,
                  grid: s.grid,
                }))}
              />
            </div>
          )
        )}
      </div>
    </div>
  )
}
