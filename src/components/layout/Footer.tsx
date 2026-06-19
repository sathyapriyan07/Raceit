import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/5 pb-16 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
          <div className="flex items-center gap-3">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-f1-red">
              <span className="text-white font-bold text-[10px]">GF</span>
            </div>
            <span className="text-sm text-gray-500">
              GridFormula &copy; {new Date().getFullYear()}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link to="/" className="text-xs text-gray-600 transition-colors hover:text-gray-400">Home</Link>
            <Link to="/results" className="text-xs text-gray-600 transition-colors hover:text-gray-400">Standings</Link>
            <Link to="/search" className="text-xs text-gray-600 transition-colors hover:text-gray-400">Search</Link>
            <Link to="/login" className="text-xs text-gray-600 transition-colors hover:text-gray-400">Sign In</Link>
          </div>
          <p className="text-xs text-gray-700">
            Not affiliated with FIA, FOM, or any F1 team.
          </p>
        </div>
      </div>
    </footer>
  )
}
