import { Bell, ChartLine, CreditCard, LayoutDashboard, LogOut, Search, Settings, ShieldCheck, Sparkles, WalletCards } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import PageTransition from './PageTransition'
import { useAuth } from '../context/AuthContext'
import { fetchAlerts, fetchSettings } from '../lib/api'

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: WalletCards, label: 'Portfolio', href: '/portfolio' },
  { icon: Sparkles, label: 'Rebalance', href: '/rebalance' },
  { icon: ChartLine, label: 'Simulation', href: '/simulation' },
  { icon: Bell, label: 'Alerts', href: '/alerts' },
  { icon: Settings, label: 'Settings', href: '/settings' },
  { icon: CreditCard, label: 'Pricing', href: '/pricing' },
]

function AppShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [search, setSearch] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const [theme, setTheme] = useState(localStorage.getItem('spr_theme') ?? 'dark')
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('spr_theme', theme)
  }, [theme])

  useEffect(() => {
    fetchAlerts()
      .then((data) => setUnreadCount(data.filter((item) => !item.is_read).length))
      .catch(() => {})

    fetchSettings()
      .then((data) => {
        if (data.preferences?.theme) {
          setTheme(data.preferences.theme)
        }
      })
      .catch(() => {})
  }, [location.pathname])

  const searchResults = useMemo(
    () => navItems.filter((item) => item.label.toLowerCase().includes(search.trim().toLowerCase())),
    [search],
  )

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    if (searchResults.length) {
      navigate(searchResults[0].href)
      setSearch('')
    }
  }

  return (
    <div className="min-h-screen bg-[#0a1018] text-slate-100">
      <div className="mx-auto grid min-h-screen max-w-[1720px] gap-8 px-5 py-5 lg:grid-cols-[300px_minmax(0,1fr)] lg:px-7 lg:py-6">
        <aside className="sidebar-shell hidden lg:flex">
          <div>
            <div className="flex items-center gap-4">
              <div className="rounded-2xl bg-gradient-to-br from-[#f5b95c] to-[#e88f4d] p-3 text-[#111722] shadow-[0_18px_50px_rgba(245,185,92,0.25)]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#f5cb83]">Smart Portfolio</p>
                <h1 className="hero-heading mt-1 text-2xl font-bold tracking-tight text-white">Rebalancer</h1>
              </div>
            </div>
            <p className="mt-6 max-w-[220px] text-sm leading-6 text-slate-400">
              A SaaS workspace for allocation control, AI-assisted rebalancing, premium analytics, and subscription-ready growth.
            </p>

            <div className="mt-10 flex items-center justify-between pr-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500">Navigation</p>
              <span className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent ml-4" />
            </div>

            <nav className="mt-5 space-y-3 pr-4">
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.href}
                    to={item.href}
                    className={({ isActive }) =>
                      `sidebar-link ${isActive ? 'sidebar-link--active' : ''}`.trim()
                    }
                  >
                    <span className="sidebar-link__icon">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span>{item.label}</span>
                  </NavLink>
                )
              })}
            </nav>
          </div>

          <div className="sidebar-account">
            <p className="text-[11px] uppercase tracking-[0.26em] text-slate-500">Signed in as</p>
            <div className="mt-4 flex items-center gap-3">
              <span className="profile-avatar">{user?.full_name?.[0] ?? 'U'}</span>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-white">{user?.full_name}</p>
                <p className="truncate text-sm text-slate-400">{user?.email}</p>
              </div>
            </div>
            <button type="button" onClick={logout} className="btn-secondary mt-5 w-full justify-center">
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </button>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="topbar-shell">
            <form onSubmit={handleSearchSubmit} className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                className="topbar-search"
                placeholder="Search dashboard, portfolio, pricing..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </form>

            <div className="flex items-center gap-3">
              <button type="button" className="icon-button" onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}>
                {theme === 'dark' ? 'Dark' : 'Light'}
              </button>
              <NavLink to="/alerts" className="icon-button relative">
                <Bell className="h-4 w-4" />
                {unreadCount ? <span className="notification-badge">{unreadCount}</span> : null}
              </NavLink>
              <div className="relative">
                <button type="button" className="profile-button" onClick={() => setProfileOpen((current) => !current)}>
                  <span className="profile-avatar">{user?.full_name?.[0] ?? 'U'}</span>
                  <span className="hidden text-sm font-medium text-white sm:inline">{user?.full_name}</span>
                </button>
                {profileOpen ? (
                  <div className="profile-menu">
                    <button type="button" className="profile-menu__item" onClick={() => navigate('/settings')}>
                      Settings
                    </button>
                    <button type="button" className="profile-menu__item" onClick={() => navigate('/pricing')}>
                      Billing
                    </button>
                    <button type="button" className="profile-menu__item" onClick={logout}>
                      Logout
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </header>

          <main className="pb-12 pt-8">
            <PageTransition>
              <Outlet />
            </PageTransition>
          </main>
        </div>
      </div>
    </div>
  )
}

export default AppShell
