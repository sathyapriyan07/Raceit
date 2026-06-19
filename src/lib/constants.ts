export const NAV_LINKS = [
  { label: 'Races', path: '/races' },
  { label: 'Drivers', path: '/drivers' },
  { label: 'Teams', path: '/teams' },
  { label: 'Circuits', path: '/circuits' },
  { label: 'Standings', path: '/results' },
  { label: 'Search', path: '/search' },
] as const

export const ENTITY_TYPES = ['driver', 'constructor', 'circuit', 'race'] as const

export const POSITION_COLORS: Record<number, string> = {
  1: 'text-f1-gold',
  2: 'text-f1-silver',
  3: 'text-f1-bronze',
}

export const COUNTRY_FLAGS: Record<string, string> = {
  'British': '🇬🇧',
  'German': '🇩🇪',
  'Spanish': '🇪🇸',
  'Finnish': '🇫🇮',
  'French': '🇫🇷',
  'Dutch': '🇳🇱',
  'Australian': '🇦🇺',
  'Mexican': '🇲🇽',
  'Italian': '🇮🇹',
  'Japanese': '🇯🇵',
  'Thai': '🇹🇭',
  'Canadian': '🇨🇦',
  'Danish': '🇩🇰',
  'Monégasque': '🇲🇨',
  'Monegasque': '🇲🇨',
  'New Zealander': '🇳🇿',
  'Russian': '🇷🇺',
  'Polish': '🇵🇱',
  'Belgian': '🇧🇪',
  'Austrian': '🇦🇹',
  'Swiss': '🇨🇭',
  'Swedish': '🇸🇪',
  'Brazilian': '🇧🇷',
  'Argentine': '🇦🇷',
  'Colombian': '🇨🇴',
  'Venezuelan': '🇻🇪',
  'American': '🇺🇸',
  'Chinese': '🇨🇳',
  'Indian': '🇮🇳',
  'Malaysian': '🇲🇾',
  'Indonesian': '🇮🇩',
  'South African': '🇿🇦',
  'Irish': '🇮🇪',
  'Portuguese': '🇵🇹',
  'Czech': '🇨🇿',
  'Hungarian': '🇭🇺',
}

export function getFlag(nationality: string | null): string {
  return nationality ? COUNTRY_FLAGS[nationality] || '' : ''
}
