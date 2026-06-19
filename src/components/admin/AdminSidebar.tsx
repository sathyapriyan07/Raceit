import { Link, useLocation } from 'react-router-dom'

const ADMIN_LINKS = [
  { label: 'Dashboard', path: '/admin' },
  { label: 'Import Seasons', path: '/admin/import/seasons' },
  { label: 'Import Races', path: '/admin/import/races' },
  { label: 'Import Drivers', path: '/admin/import/drivers' },
  { label: 'Import Constructors', path: '/admin/import/constructors' },
  { label: 'Import Circuits', path: '/admin/import/circuits' },
  { label: 'Import Results', path: '/admin/import/results' },
  { label: 'Import Qualifying', path: '/admin/import/qualifying' },
  { label: 'Import Sprint Results', path: '/admin/import/sprint-results' },
  { label: 'Import Standings', path: '/admin/import/standings' },
  { label: 'Import Schedule', path: '/admin/import/weekend-schedule' },
  { label: 'Import Driver History', path: '/admin/import/driver-team-history' },
  { label: 'Manage Seasons', path: '/admin/crud/seasons' },
  { label: 'Manage Races', path: '/admin/crud/races' },
  { label: 'Manage Drivers', path: '/admin/crud/drivers' },
  { label: 'Manage Teams', path: '/admin/crud/constructors' },
  { label: 'Manage Circuits', path: '/admin/crud/circuits' },
  { label: 'Manage Results', path: '/admin/crud/results' },
  { label: 'Featured Content', path: '/admin/featured' },
  { label: 'Hero Banners', path: '/admin/hero-banners' },
]

export default function AdminSidebar() {
  const location = useLocation()

  return (
    <aside className="w-64 flex-shrink-0 hidden lg:block">
      <div className="fixed top-20 left-0 w-64 h-[calc(100vh-5rem)] overflow-y-auto border-r border-white/10 p-4">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Admin Panel</h2>
        <nav className="space-y-1">
          {ADMIN_LINKS.map(link => {
            const isActive = location.pathname === link.path
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive ? 'bg-f1-red/20 text-f1-red font-medium' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
