import { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import SectionCard from '../components/SectionCard'
import { fetchSettings, fetchSubscription, getErrorMessage, updateSettings } from '../lib/api'

function SettingsPage() {
  const [form, setForm] = useState({
    full_name: '',
    age: 30,
    income_level: 'medium',
    risk_tolerance: 'moderate',
    theme: 'dark',
    preferred_broker: 'groww',
    notifications_enabled: true,
    ai_insights_enabled: true,
  })
  const [subscription, setSubscription] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([fetchSettings(), fetchSubscription()])
      .then(([settings, subscriptionData]) => {
        setForm({
          ...settings.profile,
          ...settings.preferences,
          age: settings.profile.age ?? 30,
          income_level: settings.profile.income_level ?? 'medium',
          risk_tolerance: settings.profile.risk_tolerance ?? 'moderate',
        })
        setSubscription(subscriptionData)
      })
      .catch((requestError) => setError(getErrorMessage(requestError, 'Unable to load settings.')))
  }, [])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      const saved = await updateSettings({
        ...form,
        age: Number(form.age),
      })
      document.documentElement.classList.toggle('dark', saved.preferences.theme === 'dark')
      localStorage.setItem('spr_theme', saved.preferences.theme)
      setForm({
        ...saved.profile,
        ...saved.preferences,
        age: saved.profile.age ?? 30,
        income_level: saved.profile.income_level ?? 'medium',
        risk_tolerance: saved.profile.risk_tolerance ?? 'moderate',
      })
      setMessage('Settings saved successfully.')
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to save settings.'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace Settings"
        title="Control theme, risk inputs, and subscription state."
        description="Settings centralize your portfolio profile, product preferences, and billing plan so the experience feels like a polished fintech SaaS workspace."
      />
      {error ? <div className="error-banner">{error}</div> : null}
      {message ? <div className="success-banner">{message}</div> : null}

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <SectionCard title="Investor Preferences" subtitle="These settings shape your analytics, AI hints, broker CTAs, and workspace appearance." className="premium-panel">
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="label">Full name</label>
              <input className="field" name="full_name" value={form.full_name} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Age</label>
              <input className="field" type="number" name="age" min="18" max="100" value={form.age} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Theme</label>
              <select className="field" name="theme" value={form.theme} onChange={handleChange}>
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </div>
            <div>
              <label className="label">Income level</label>
              <select className="field" name="income_level" value={form.income_level} onChange={handleChange}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="very high">Very high</option>
              </select>
            </div>
            <div>
              <label className="label">Risk tolerance</label>
              <select className="field" name="risk_tolerance" value={form.risk_tolerance} onChange={handleChange}>
                <option value="conservative">Conservative</option>
                <option value="moderate">Moderate</option>
                <option value="aggressive">Aggressive</option>
              </select>
            </div>
            <div>
              <label className="label">Preferred broker</label>
              <select className="field" name="preferred_broker" value={form.preferred_broker} onChange={handleChange}>
                <option value="groww">Groww</option>
                <option value="zerodha">Zerodha</option>
              </select>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <input id="notifications_enabled" type="checkbox" name="notifications_enabled" checked={form.notifications_enabled} onChange={handleChange} />
              <label htmlFor="notifications_enabled" className="text-sm text-slate-200">Enable notifications</label>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <input id="ai_insights_enabled" type="checkbox" name="ai_insights_enabled" checked={form.ai_insights_enabled} onChange={handleChange} />
              <label htmlFor="ai_insights_enabled" className="text-sm text-slate-200">Enable AI insights panel</label>
            </div>
            <div className="md:col-span-2">
              <button type="submit" className="btn-primary">Save Settings</button>
            </div>
          </form>
        </SectionCard>

        <SectionCard title="Subscription" subtitle="Manage your current plan and see which premium capabilities are unlocked." className="premium-panel">
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Current plan</p>
            <p className="mt-3 text-3xl font-bold text-white">{subscription?.plan_name ?? 'Loading...'}</p>
            <p className="mt-2 text-sm text-slate-400">Status: {subscription?.status ?? 'unknown'}</p>
            <div className="mt-6 space-y-3">
              {Object.entries(subscription?.feature_access ?? {}).map(([feature, enabled]) => (
                <div key={feature} className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
                  <span className="text-sm capitalize text-slate-200">{feature.replaceAll('_', ' ')}</span>
                  <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${enabled ? 'text-emerald-300' : 'text-slate-500'}`}>
                    {enabled ? 'Enabled' : 'Locked'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}

export default SettingsPage
