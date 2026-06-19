import { Outlet, Link, useLocation } from 'react-router-dom'
import AdminSidebar from '@/components/admin/AdminSidebar'
import AdminGuard from '@/components/admin/AdminGuard'
import { useAuth } from '@/lib/auth'

export default function AdminLayout() {
  const { user, profile, isAdmin, signOut } = useAuth()
  const location = useLocation()

  return (
    <AdminGuard>
      <div className="min-h-screen flex flex-col">
        <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-3 border-b border-white/10 bg-f1-dark/80 backdrop-blur-xl sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-sm text-gray-400 hover:text-white transition-colors">&larr; Back to site</Link>
            <span className="text-sm text-gray-600">|</span>
            <span className="text-sm text-gray-400">Admin Panel</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500 hidden sm:block">
              {profile?.email || user?.email}
              {isAdmin && <span className="ml-2 px-2 py-0.5 rounded bg-f1-red/20 text-f1-red text-xs font-medium">admin</span>}
            </span>
            <button
              onClick={signOut}
              className="px-3 py-1.5 rounded-lg text-sm glass text-gray-300 hover:bg-white/10 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
        <div className="flex flex-1">
          <AdminSidebar />
          <div className="flex-1 min-w-0">
            <div className="lg:hidden px-4 py-4 border-b border-white/10">
              <div className="flex gap-2 overflow-x-auto">
                <Link to="/admin" className="px-3 py-1.5 rounded-lg text-sm bg-f1-red/20 text-f1-red whitespace-nowrap">Dashboard</Link>
                <Link to="/admin/import/seasons" className="px-3 py-1.5 rounded-lg text-sm glass text-gray-300 whitespace-nowrap">Import</Link>
                <Link to="/admin/crud/seasons" className="px-3 py-1.5 rounded-lg text-sm glass text-gray-300 whitespace-nowrap">Manage</Link>
              </div>
            </div>
            <div className="p-4 sm:p-6 lg:p-8 max-w-6xl">
              <Outlet />
            </div>
          </div>
        </div>
      </div>
    </AdminGuard>
  )
}
