export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function formatDateShort(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatTime(date: string, time?: string | null): string {
  if (time) {
    const dt = new Date(`${date}T${time}`)
    return dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })
  }
  return ''
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}

export function getPositionColor(position: number | null): string {
  if (!position) return 'text-gray-400'
  if (position === 1) return 'text-f1-gold'
  if (position === 2) return 'text-f1-silver'
  if (position === 3) return 'text-f1-bronze'
  return 'text-white'
}

export function getImageUrl(url: string | null, fallback?: string): string {
  return url || fallback || '/placeholder.svg'
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}
