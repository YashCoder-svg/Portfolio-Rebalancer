import { useEffect, useState } from 'react'
import { BarChart3, TrendingDown, TrendingUp } from 'lucide-react'
import FeatureGate from '../components/FeatureGate'
import SectionCard from '../components/SectionCard'
import StatCard from '../components/StatCard'
import { fetchSimulationScenario, fetchSubscription, getErrorMessage } from '../lib/api'

function currency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value ?? 0)
}

const scenarioMeta = {
  base: {
    label: 'Base Case',
    copy: 'A balanced environment for comparing monthly and yearly discipline without extreme market assumptions.',
    icon: BarChart3,
  },
  crash: {
    label: 'Market Crash',
    copy: 'Stress-test how your allocation behaves when downside pressure hits early in the year.',
    icon: TrendingDown,
  },
  bull: {
    label: 'Bull Run',
    copy: 'Compare strategy outcomes when the market trends upward and rewards staying invested.',
    icon: TrendingUp,
  },
}

function SimulationPage() {
  const [scenario, setScenario] = useState('base')
  const [simulation, setSimulation] = useState({ points: [], starting_value: 0, ending_monthly_value: 0, ending_yearly_value: 0 })
  const [subscription, setSubscription] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchSubscription().then(setSubscription).catch(() => {})
  }, [])

  useEffect(() => {
    fetchSimulationScenario(scenario)
      .then(setSimulation)
      .catch((requestError) => setError(getErrorMessage(requestError, 'Unable to load simulation scenario.')))
  }, [scenario])

  return (
    <div className="space-y-8">
      <section className="grid gap-8 xl:grid-cols-[1.2fr_0.8fr] xl:items-start">
        <div className="space-y-5">
          <p className="page-eyebrow">Scenario Lab</p>
          <div className="max-w-4xl">
            <h1 className="hero-heading text-4xl font-black tracking-tight text-white sm:text-5xl xl:text-6xl">
              Stress-test allocation strategies before making a move.
            </h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-300">
              Model market crash and bull run environments to see how monthly and yearly rebalancing strategies diverge over time.
            </p>
          </div>
        </div>

        <div className="premium-panel p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Scenario Controls</p>
          <div className="mt-5 grid gap-3">
            {Object.entries(scenarioMeta).map(([key, meta]) => {
              const Icon = meta.icon
              const isActive = scenario === key

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setScenario(key)}
                  className={`flex items-start gap-3 rounded-2xl border px-4 py-4 text-left transition ${
                    isActive
                      ? 'border-[#f5b95c]/35 bg-[linear-gradient(90deg,rgba(245,185,92,0.12),rgba(79,209,197,0.04))] shadow-[inset_0_0_0_1px_rgba(245,185,92,0.08)]'
                      : 'border-white/8 bg-white/[0.03] hover:border-white/14 hover:bg-white/[0.05]'
                  }`}
                >
                  <span className={`mt-0.5 flex h-10 w-10 items-center justify-center rounded-2xl ${isActive ? 'bg-[#f5b95c]/14 text-[#f5cb83]' : 'bg-white/[0.05] text-slate-400'}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-base font-semibold text-white">{meta.label}</span>
                    <span className="mt-1 block text-sm leading-6 text-slate-400">{meta.copy}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {error ? <div className="error-banner">{error}</div> : null}

      <FeatureGate
        allowed={subscription?.feature_access?.simulation}
        title="Scenario simulation is unlocked on Pro."
        description="Upgrade to compare crash, base, and bull-run paths with premium scenario testing and downloadable reports."
      >
        <div className="grid gap-5 md:grid-cols-3">
          <StatCard label="Starting Value" value={simulation.starting_value} prefix="Rs " formatter={(item) => Math.round(item).toLocaleString('en-IN')} helper="Current marked portfolio value" />
          <StatCard label="Monthly Rebalance" value={simulation.ending_monthly_value} prefix="Rs " formatter={(item) => Math.round(item).toLocaleString('en-IN')} helper="Ending value under active discipline" tone="positive" />
          <StatCard label="Yearly Rebalance" value={simulation.ending_yearly_value} prefix="Rs " formatter={(item) => Math.round(item).toLocaleString('en-IN')} helper="Ending value under lighter intervention" tone="warning" />
        </div>

        <SectionCard
          title={`${scenarioMeta[scenario].label} Comparison`}
          subtitle="Use this view to compare strategy outcomes across each month of the selected market environment."
          className="premium-panel"
        >
          <div className="grid gap-4">
            {simulation.points.map((point) => (
              <div key={point.period} className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.03] px-5 py-4">
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-[#f5b95c]/12 p-3 text-[#f6ca7b]">
                    <BarChart3 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">{point.period}</p>
                    <p className="text-sm text-slate-400">Scenario: {scenarioMeta[scenario].label}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-400">Monthly {currency(point.monthly_rebalance_value)}</p>
                  <p className="text-sm text-slate-300">Yearly {currency(point.yearly_rebalance_value)}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </FeatureGate>
    </div>
  )
}

export default SimulationPage
