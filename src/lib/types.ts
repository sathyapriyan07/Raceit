export interface Season {
  id: string
  year: number
  url: string | null
  created_at: string
  updated_at: string
}

export interface Race {
  id: string
  season_id: string
  round: number
  name: string
  date: string
  time: string | null
  url: string | null
  circuit_id: string | null
  created_at: string
  updated_at: string
}

export interface Circuit {
  id: string
  name: string
  location: string | null
  country: string | null
  lat: number | null
  lng: number | null
  alt: number | null
  url: string | null
  image_url: string | null
  description: string | null
  length: string | null
  turns: number | null
  lap_record: string | null
  lap_record_driver: string | null
  lap_record_year: number | null
  created_at: string
  updated_at: string
}

export interface Driver {
  id: string
  code: string | null
  first_name: string
  last_name: string
  date_of_birth: string | null
  nationality: string | null
  url: string | null
  image_url: string | null
  biography: string | null
  created_at: string
  updated_at: string
}

export interface Constructor {
  id: string
  name: string
  nationality: string | null
  url: string | null
  image_url: string | null
  biography: string | null
  created_at: string
  updated_at: string
}

export interface Result {
  id: string
  race_id: string
  driver_id: string
  constructor_id: string
  grid: number | null
  position: number | null
  position_text: string | null
  points: number
  laps: number | null
  time: string | null
  status: string | null
  created_at: string
  updated_at: string
}

export interface Qualifying {
  id: string
  race_id: string
  driver_id: string
  constructor_id: string
  position: number | null
  q1: string | null
  q2: string | null
  q3: string | null
  created_at: string
  updated_at: string
}

export interface SprintResult {
  id: string
  race_id: string
  driver_id: string
  constructor_id: string
  grid: number | null
  position: number | null
  position_text: string | null
  points: number
  laps: number | null
  time: string | null
  status: string | null
  created_at: string
  updated_at: string
}

export interface DriverStanding {
  id: string
  race_id: string
  driver_id: string
  constructor_id: string
  points: number
  position: number | null
  wins: number
  created_at: string
  updated_at: string
}

export interface ConstructorStanding {
  id: string
  race_id: string
  constructor_id: string
  points: number
  position: number | null
  wins: number
  created_at: string
  updated_at: string
}

export interface FeaturedContent {
  id: string
  entity_type: string
  entity_id: string
  title: string
  subtitle: string | null
  image_url: string | null
  sort_order: number
  active: boolean
  created_at: string
  updated_at: string
}

export interface HeroBanner {
  id: string
  title: string
  subtitle: string | null
  image_url: string | null
  entity_type: string | null
  entity_id: string | null
  active: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export interface DriverTeamHistory {
  id: string
  driver_id: string
  constructor_id: string
  season_id: string
  created_at: string
  updated_at: string
}

export interface WeekendSchedule {
  id: string
  race_id: string
  session_name: string
  date: string
  time: string | null
  created_at: string
  updated_at: string
}

export interface RaceWithRelations extends Race {
  circuit?: Circuit
  season?: Season
}

export interface ResultWithRelations extends Result {
  driver?: Driver
  constructor?: Constructor
  race?: RaceWithRelations
}

export interface QualifyingWithRelations extends Qualifying {
  driver?: Driver
  constructor?: Constructor
}

export interface SprintResultWithRelations extends SprintResult {
  driver?: Driver
  constructor?: Constructor
}

export interface DriverStandingWithRelations extends DriverStanding {
  driver?: Driver
  race?: Race
}

export interface ConstructorStandingWithRelations extends ConstructorStanding {
  constructor?: Constructor
  race?: Race
}

export interface DriverTeamHistoryWithRelations extends DriverTeamHistory {
  constructor?: Constructor
  season?: Season
}
