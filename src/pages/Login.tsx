import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '@/lib/auth'
import Hero from '@/components/ui/Hero'
import GlassPanel from '@/components/ui/GlassPanel'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const { signIn, signUp, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as any)?.from || '/admin'

  if (user) {
    navigate(from, { replace: true })
    return null
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    const err = mode === 'login'
      ? await signIn(email, password)
      : await signUp(email, password)

    if (err) setError(err)
    else if (mode === 'signup') {
      setError('Account created! Sign in after admin grants you access.')
      setMode('login')
    }
  }

  return (
    <div>
      <Hero title="Admin Access" subtitle="Sign in" height="h-[40vh] md:h-[50vh]" />

      <div className="max-w-md mx-auto px-4 -mt-12 relative z-10 pb-12">
        <GlassPanel>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-f1-red/50"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-f1-red/50"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className={`text-sm ${error.includes('created') ? 'text-green-400' : 'text-f1-red'}`}>
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-f1-red text-white font-medium hover:bg-f1-red/80 transition-colors"
            >
              {mode === 'login' ? 'Sign In' : 'Sign Up'}
            </button>

            <p className="text-sm text-center text-gray-400">
              {mode === 'login' ? (
                <>No account? <button type="button" onClick={() => { setMode('signup'); setError('') }} className="text-f1-red hover:underline">Sign up</button></>
              ) : (
                <>Have an account? <button type="button" onClick={() => { setMode('login'); setError('') }} className="text-f1-red hover:underline">Sign in</button></>
              )}
            </p>
          </form>

          <div className="mt-6 pt-6 border-t border-white/10">
            <p className="text-xs text-gray-500 text-center">
              First-time setup: After signing up, run this in Supabase SQL Editor to grant admin:<br />
              <code className="text-f1-red">SELECT set_admin('your-user-id');</code>
            </p>
          </div>
        </GlassPanel>
      </div>
    </div>
  )
}
