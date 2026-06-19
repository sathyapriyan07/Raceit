import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { NAV_LINKS } from '@/lib/constants'
import { useAuth } from '@/lib/auth'

const MOBILE_TABS = [
  { label: 'Home', path: '/', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { label: 'Races', path: '/races', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
  { label: 'Drivers', path: '/drivers', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
  { label: 'Teams', path: '/teams', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const { user, isAdmin, signOut } = useAuth()

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 60)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      {/* Desktop Nav */}
      <motion.nav
        initial={false}
        animate={{
          height: scrolled ? 56 : 72,
          backgroundColor: scrolled ? 'rgba(5,5,5,0.92)' : 'transparent',
          backdropFilter: scrolled ? 'blur(16px)' : 'blur(0px)',
        }}
        className="fixed top-0 left-0 right-0 z-50 hidden md:block transition-shadow duration-300"
        style={scrolled ? { boxShadow: '0 1px 0 rgba(255,255,255,0.05)' } : undefined}
      >
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-f1-red flex items-center justify-center shadow-lg shadow-f1-red/20">
              <span className="text-white font-bold text-xs tracking-tight">GF</span>
            </div>
            <span className="text-base font-bold tracking-tight">
              Grid<span className="text-f1-red">Formula</span>
            </span>
          </Link>

          <div className="flex items-center gap-1">
            {NAV_LINKS.map(link => {
              const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + '/')
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative px-3 py-1.5 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
                    isActive ? 'text-white' : 'text-gray-500 hover:text-white'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span layoutId="nav-underline" className="absolute -bottom-0.5 left-2 right-2 h-0.5 bg-f1-red rounded-full" />
                  )}
                </Link>
              )
            })}
          </div>

          <div className="flex items-center gap-3">
            <Link to="/search" className="p-2 text-gray-500 hover:text-white transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </Link>
            {isAdmin ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/admin"
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider bg-f1-red text-white hover:bg-red-700 transition-colors"
                >
                  Admin
                </Link>
                <button onClick={signOut} className="text-xs text-gray-500 hover:text-white transition-colors">
                  Sign Out
                </button>
              </div>
            ) : user ? (
              <button onClick={signOut} className="text-xs text-gray-500 hover:text-white transition-colors">
                Sign Out
              </button>
            ) : (
              <Link
                to="/login"
                className="px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider bg-f1-red text-white hover:bg-red-700 transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </motion.nav>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#050505]/95 backdrop-blur-xl border-t border-white/10 md:hidden safe-area-bottom">
        <div className="flex items-center justify-around h-14">
          {MOBILE_TABS.map(tab => {
            const isActive = location.pathname === tab.path
            return (
              <Link
                key={tab.path}
                to={tab.path}
                className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1 transition-colors ${
                  isActive ? 'text-f1-red' : 'text-gray-600'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={tab.icon} />
                </svg>
                <span className="text-[10px] font-medium uppercase tracking-wider">{tab.label}</span>
              </Link>
            )
          })}
          {/* Mobile Search */}
          <Link
            to="/search"
            className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1 transition-colors ${
              location.pathname === '/search' ? 'text-f1-red' : 'text-gray-600'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span className="text-[10px] font-medium uppercase tracking-wider">Search</span>
          </Link>
        </div>
      </nav>

      {/* Mobile spacer for bottom nav */}
      <div className="h-14 md:hidden" />

      {/* Mobile hamburger menu (for admin/auth links) */}
      <div className="fixed top-4 right-4 z-50 md:hidden">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="w-9 h-9 rounded-full glass-strong flex items-center justify-center"
        >
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/80 backdrop-blur-md md:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="absolute top-16 right-4 left-4 glass-strong rounded-2xl p-4 space-y-1"
              onClick={e => e.stopPropagation()}
            >
              <Link to="/results" onClick={() => setMobileOpen(false)} className="block px-4 py-3 rounded-xl text-sm text-gray-300 hover:bg-white/5">
                Standings
              </Link>
              {isAdmin ? (
                <>
                  <Link to="/admin" onClick={() => setMobileOpen(false)} className="block px-4 py-3 rounded-xl text-sm text-f1-red font-semibold hover:bg-white/5">
                    Admin Panel
                  </Link>
                  <button onClick={() => { signOut(); setMobileOpen(false) }} className="block w-full text-left px-4 py-3 rounded-xl text-sm text-gray-500 hover:bg-white/5">
                    Sign Out
                  </button>
                </>
              ) : user ? (
                <button onClick={() => { signOut(); setMobileOpen(false) }} className="block w-full text-left px-4 py-3 rounded-xl text-sm text-gray-500 hover:bg-white/5">
                  Sign Out
                </button>
              ) : (
                <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-4 py-3 rounded-xl text-sm text-f1-red font-semibold hover:bg-white/5">
                  Sign In
                </Link>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
