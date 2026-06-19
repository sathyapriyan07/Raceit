import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/lib/auth'
import Loading from '@/components/ui/Loading'

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, isAdmin } = useAuth()
  const location = useLocation()

  if (loading) return <Loading />

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />
  }

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-f1-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0 0v2m0-2h2m-2 0H10m9.364-7.364A9 9 0 1112 3a9 9 0 017.364 4.636z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold mb-2">Access Denied</h2>
          <p className="text-gray-400 mb-6">You need admin privileges to access this area.</p>
          <a href="/" className="px-6 py-2.5 rounded-lg bg-f1-red text-white font-medium hover:bg-f1-red/80 transition-colors">
            Go Home
          </a>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
