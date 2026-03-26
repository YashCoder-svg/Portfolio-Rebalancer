import { ArrowRight, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../lib/api'

const registerDefaults = {
  full_name: '',
  email: '',
  password: '',
  age: 30,
  income_level: 'high',
  risk_tolerance: 'moderate',
}

const loginDefaults = {
  email: 'demo@portfolio.ai',
  password: 'Demo@12345',
}

function AuthPage() {
  const { user, login, register } = useAuth()
  const [mode, setMode] = useState('login')
  const [loginForm, setLoginForm] = useState(loginDefaults)
  const [registerForm, setRegisterForm] = useState(registerDefaults)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) {
    return <Navigate to="/" replace />
  }

  const handleLogin = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      await login(loginForm)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to sign in.'))
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      await register({
        ...registerForm,
        age: Number(registerForm.age),
      })
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to create your account.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-[1400px] gap-4 lg:grid-cols-[1.08fr_0.92fr]">
        <section className="glass-panel relative overflow-hidden p-8 sm:p-10 lg:p-12">
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-r from-[#1f355a]/12 via-transparent to-[#b89150]/16" />
          <div className="relative">
            <div className="inline-flex rounded-full border border-[#d7c39e] bg-[#fbf4e8] px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#8a6a37] dark:border-[#b28e53]/20 dark:bg-[#b28e53]/10 dark:text-[#e0c48e]">
              Heritage portfolio desk
            </div>
            <h1 className="hero-heading mt-6 max-w-2xl text-5xl font-black tracking-tight text-slate-950 dark:text-white sm:text-6xl">
              Rebalance with discipline, not guesswork.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              Monitor live holdings, compare against target allocations, and receive tax-aware, trend-sensitive rebalance suggestions in one modern workspace.
            </p>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                ['Live portfolio lens', 'Track current value, gain/loss, and allocation drift in real time.'],
                ['Risk-aware strategy', 'Tune recommendations using age, income, and tolerance inputs.'],
                ['Alert-first operations', 'Catch 5% allocation drift and market crash signals fast.'],
              ].map(([title, text]) => (
                <div key={title} className="panel-soft p-5">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{text}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 rounded-[2rem] bg-[#1b2640] px-6 py-6 text-[#fff7ea] shadow-[0_24px_70px_rgba(27,38,64,0.32)]">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-[#b89150] p-3 text-[#1b2640]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Demo access ready</p>
                  <p className="text-sm text-slate-300">Use the preloaded demo investor account to explore instantly.</p>
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-white/8 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Email</p>
                  <p className="mt-2 font-semibold">demo@portfolio.ai</p>
                </div>
                <div className="rounded-2xl bg-white/8 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Password</p>
                  <p className="mt-2 font-semibold">Demo@12345</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="glass-panel flex flex-col justify-center p-8 sm:p-10 lg:p-12">
          <div className="mb-8 flex rounded-full bg-[#eee3d0] p-1 dark:bg-[#202a38]">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 rounded-full px-4 py-3 text-sm font-semibold transition ${mode === 'login' ? 'bg-[#1f355a] text-[#fff7ea] shadow-sm dark:bg-[#b89150] dark:text-[#142033]' : 'text-slate-500 dark:text-slate-400'}`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex-1 rounded-full px-4 py-3 text-sm font-semibold transition ${mode === 'register' ? 'bg-[#1f355a] text-[#fff7ea] shadow-sm dark:bg-[#b89150] dark:text-[#142033]' : 'text-slate-500 dark:text-slate-400'}`}
            >
              Sign up
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="label">Email</label>
                <input className="field" type="email" value={loginForm.email} onChange={(event) => setLoginForm((current) => ({ ...current, email: event.target.value }))} />
              </div>
              <div>
                <label className="label">Password</label>
                <input className="field" type="password" value={loginForm.password} onChange={(event) => setLoginForm((current) => ({ ...current, password: event.target.value }))} />
              </div>
              {error ? <p className="text-sm text-rose-600 dark:text-rose-300">{error}</p> : null}
              <button type="submit" className="btn-primary w-full" disabled={loading}>
                {loading ? 'Signing in...' : 'Enter Dashboard'}
                <ArrowRight className="ml-2 h-4 w-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="label">Full name</label>
                <input className="field" value={registerForm.full_name} onChange={(event) => setRegisterForm((current) => ({ ...current, full_name: event.target.value }))} required />
              </div>
              <div className="md:col-span-2">
                <label className="label">Email</label>
                <input className="field" type="email" value={registerForm.email} onChange={(event) => setRegisterForm((current) => ({ ...current, email: event.target.value }))} required />
              </div>
              <div className="md:col-span-2">
                <label className="label">Password</label>
                <input className="field" type="password" value={registerForm.password} onChange={(event) => setRegisterForm((current) => ({ ...current, password: event.target.value }))} required />
              </div>
              <div>
                <label className="label">Age</label>
                <input className="field" type="number" min="18" max="100" value={registerForm.age} onChange={(event) => setRegisterForm((current) => ({ ...current, age: event.target.value }))} />
              </div>
              <div>
                <label className="label">Income level</label>
                <select className="field" value={registerForm.income_level} onChange={(event) => setRegisterForm((current) => ({ ...current, income_level: event.target.value }))}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="very high">Very high</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="label">Risk tolerance</label>
                <select className="field" value={registerForm.risk_tolerance} onChange={(event) => setRegisterForm((current) => ({ ...current, risk_tolerance: event.target.value }))}>
                  <option value="conservative">Conservative</option>
                  <option value="moderate">Moderate</option>
                  <option value="aggressive">Aggressive</option>
                </select>
              </div>
              {error ? <p className="text-sm text-rose-600 dark:text-rose-300 md:col-span-2">{error}</p> : null}
              <div className="md:col-span-2">
                <button type="submit" className="btn-primary w-full" disabled={loading}>
                  {loading ? 'Creating account...' : 'Create Account'}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  )
}

export default AuthPage
