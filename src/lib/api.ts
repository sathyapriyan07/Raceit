import { supabase } from './supabase'
import type {
  Season, Race, Circuit, Driver, Constructor,
  Result, Qualifying, SprintResult,
  DriverStanding, ConstructorStanding,
  FeaturedContent, HeroBanner, DriverTeamHistory, WeekendSchedule,
  RaceWithRelations, ResultWithRelations, QualifyingWithRelations,
  SprintResultWithRelations, DriverStandingWithRelations,
  ConstructorStandingWithRelations, DriverTeamHistoryWithRelations,
} from './types'

export async function getSeasons(): Promise<Season[]> {
  const { data } = await supabase.from('seasons').select('*').order('year', { ascending: false })
  return (data as Season[]) || []
}

export async function getSeason(id: string): Promise<Season | null> {
  const { data } = await supabase.from('seasons').select('*').eq('id', id).single()
  return data as Season | null
}

export async function getRaces(seasonId?: string): Promise<RaceWithRelations[]> {
  let query = supabase.from('races').select('*, circuit:circuits(*)').order('date', { ascending: false }) as any
  if (seasonId) query = query.eq('season_id', seasonId)
  const { data } = await query
  return (data as RaceWithRelations[]) || []
}

export async function getRace(id: string): Promise<RaceWithRelations | null> {
  const { data } = await supabase.from('races').select('*, circuit:circuits(*), season:seasons(*)').eq('id', id).single() as any
  return data as RaceWithRelations | null
}

export async function getUpcomingRaces(limit = 10): Promise<RaceWithRelations[]> {
  const { data } = await supabase.from('races').select('*, circuit:circuits(*)').gte('date', new Date().toISOString().split('T')[0]).order('date', { ascending: true }).limit(limit) as any
  return (data as RaceWithRelations[]) || []
}

export async function getLatestRaces(limit = 10): Promise<RaceWithRelations[]> {
  const { data } = await supabase.from('races').select('*, circuit:circuits(*)').lt('date', new Date().toISOString().split('T')[0]).order('date', { ascending: false }).limit(limit) as any
  return (data as RaceWithRelations[]) || []
}

export async function getCircuits(): Promise<Circuit[]> {
  const { data } = await supabase.from('circuits').select('*').order('name')
  return (data as Circuit[]) || []
}

export async function getCircuit(id: string): Promise<Circuit | null> {
  const { data } = await supabase.from('circuits').select('*').eq('id', id).single()
  return data as Circuit | null
}

export async function getDrivers(): Promise<Driver[]> {
  const { data } = await supabase.from('drivers').select('*').order('last_name')
  return (data as Driver[]) || []
}

export async function getDriver(id: string): Promise<Driver | null> {
  const { data } = await supabase.from('drivers').select('*').eq('id', id).single()
  return data as Driver | null
}

export async function getConstructors(): Promise<Constructor[]> {
  const { data } = await supabase.from('constructors').select('*').order('name')
  return (data as Constructor[]) || []
}

export async function getConstructor(id: string): Promise<Constructor | null> {
  const { data } = await supabase.from('constructors').select('*').eq('id', id).single()
  return data as Constructor | null
}

export async function getResults(raceId: string): Promise<ResultWithRelations[]> {
  const { data } = await supabase.from('results').select('*, driver:drivers(*), constructor:constructors(*)').eq('race_id', raceId).order('position', { ascending: true }) as any
  return (data as ResultWithRelations[]) || []
}

export async function getQualifying(raceId: string): Promise<QualifyingWithRelations[]> {
  const { data } = await supabase.from('qualifying').select('*, driver:drivers(*), constructor:constructors(*)').eq('race_id', raceId).order('position', { ascending: true }) as any
  return (data as QualifyingWithRelations[]) || []
}

export async function getSprintResults(raceId: string): Promise<SprintResultWithRelations[]> {
  const { data } = await supabase.from('sprint_results').select('*, driver:drivers(*), constructor:constructors(*)').eq('race_id', raceId).order('position', { ascending: true }) as any
  return (data as SprintResultWithRelations[]) || []
}

export async function getDriverStandings(seasonId?: string): Promise<DriverStandingWithRelations[]> {
  let query = supabase.from('driver_standings').select('*, driver:drivers(*), race:races!inner(season_id)').order('position', { ascending: true }) as any
  if (seasonId) query = query.eq('race.season_id', seasonId)
  const { data } = await query
  return (data as DriverStandingWithRelations[]) || []
}

export async function getConstructorStandings(seasonId?: string): Promise<ConstructorStandingWithRelations[]> {
  let query = supabase.from('constructor_standings').select('*, constructor:constructors(*), race:races!inner(season_id)').order('position', { ascending: true }) as any
  if (seasonId) query = query.eq('race.season_id', seasonId)
  const { data } = await query
  return (data as ConstructorStandingWithRelations[]) || []
}

export async function getDriverTeamHistory(driverId: string): Promise<DriverTeamHistoryWithRelations[]> {
  const { data } = await supabase.from('driver_team_history').select('*, constructor:constructors(*), season:seasons(*)').eq('driver_id', driverId).order('season_id', { ascending: false }) as any
  return (data as DriverTeamHistoryWithRelations[]) || []
}

export async function getWeekendSchedule(raceId: string): Promise<WeekendSchedule[]> {
  const { data } = await supabase.from('weekend_schedule').select('*').eq('race_id', raceId).order('date', { ascending: true })
  return (data as WeekendSchedule[]) || []
}

export async function getFeaturedContent(entityType?: string): Promise<FeaturedContent[]> {
  let query = supabase.from('featured_content').select('*').eq('active', true).order('sort_order', { ascending: true })
  if (entityType) query = query.eq('entity_type', entityType)
  const { data } = await query
  return (data as FeaturedContent[]) || []
}

export async function getHeroBanners(): Promise<HeroBanner[]> {
  const { data } = await supabase.from('hero_banners').select('*').eq('active', true).order('sort_order', { ascending: true })
  return (data as HeroBanner[]) || []
}

export async function searchAll(term: string): Promise<{
  drivers: Driver[]
  constructors: Constructor[]
  circuits: Circuit[]
  races: RaceWithRelations[]
}> {
  const [drivers, constructors, circuits, races] = await Promise.all([
    supabase.from('drivers').select('*').or(`first_name.ilike.%${term}%,last_name.ilike.%${term}%,nationality.ilike.%${term}%`).limit(5) as any,
    supabase.from('constructors').select('*').or(`name.ilike.%${term}%,nationality.ilike.%${term}%`).limit(5) as any,
    supabase.from('circuits').select('*').or(`name.ilike.%${term}%,location.ilike.%${term}%,country.ilike.%${term}%`).limit(5) as any,
    supabase.from('races').select('*, circuit:circuits(*)').or(`name.ilike.%${term}%`).limit(5) as any,
  ])
  return {
    drivers: (drivers.data as Driver[]) || [],
    constructors: (constructors.data as Constructor[]) || [],
    circuits: (circuits.data as Circuit[]) || [],
    races: (races.data as RaceWithRelations[]) || [],
  }
}

export async function getDriverStats(driverId: string) {
  const { data: results } = await supabase.from('results').select('*, race:races(*)').eq('driver_id', driverId) as any
  if (!results) return { wins: 0, podiums: 0, poles: 0, races: 0, points: 0 }
  const wins = results.filter((r: any) => r.position === 1).length
  const podiums = results.filter((r: any) => r.position !== null && r.position <= 3).length
  const points = results.reduce((sum: number, r: any) => sum + r.points, 0)
  return { wins, podiums, races: results.length, points, poles: 0 }
}

export async function getConstructorStats(constructorId: string) {
  const { data: results } = await supabase.from('results').select('*, race:races(*)').eq('constructor_id', constructorId) as any
  if (!results) return { wins: 0, podiums: 0, races: 0, points: 0 }
  const wins = results.filter((r: any) => r.position === 1).length
  const podiums = results.filter((r: any) => r.position !== null && r.position <= 3).length
  const points = results.reduce((sum: number, r: any) => sum + r.points, 0)
  return { wins, podiums, races: results.length, points }
}

export async function getRacesByCircuit(circuitId: string): Promise<RaceWithRelations[]> {
  const { data } = await supabase.from('races').select('*, season:seasons(*)').eq('circuit_id', circuitId).order('date', { ascending: false }) as any
  return (data as RaceWithRelations[]) || []
}
