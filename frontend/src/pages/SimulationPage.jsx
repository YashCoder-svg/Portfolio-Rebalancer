import { useEffect, useState } from 'react'
import { BarChart3 } from 'lucide-react'
import FeatureGate from '../components/FeatureGate'
import PageHeader from '../components/PageHeader'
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
    <div className="space-y-6">
      <PageHeader
        eyebrow="Scenario Lab"
        title="Stress-test allocation strategies before making a move."
        description="Model market crash and bull run environments to see how monthly and yearly rebalancing strategies diverge over time."
        actions={
          <div className="flex flex-wrap gap-2">
            {[
              ['base', 'Base Case'],
              ['crash', 'Market Crash'],
              ['bull', 'Bull Run'],
            ].map(([key, label]) => (
              <button key={key} type="button" className={`btn-secondary ${scenario === key ? 'ring-2 ring-[#f5b95c]/50' : ''}`} onClick={() => setScenario(key)}>
                {label}
              </button>
            ))}
          </div>
        }
      />

      {error ? <div className="error-banner">{error}</div> : null}

      <FeatureGate
        allowed={subscription?.feature_access?.simulation}
        title="Scenario simulation is unlocked on Pro."
        description="Upgrade to compare crash, base, and bull-run paths with premium scenario testing and downloadable reports."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard label="Starting Value" value={currency(simulation.starting_value)} helper="Current marked portfolio value" />
          <StatCard label="Monthly Rebalance" value={currency(simulation.ending_monthly_value)} helper="Ending value under active discipline" tone="positive" />
          <StatCard label="Yearly Rebalance" value={currency(simulation.ending_yearly_value)} helper="Ending value under lighter intervention" tone="warning" />
        </div>

        <SectionCard title="Scenario Comparison" subtitle="Use this view to compare strategies across changing market environments." className="premium-panel">
          <div className="grid gap-3">
            {simulation.points.map((point) => (
              <div key={point.period} className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-[#f5b95c]/12 p-3 text-[#f6ca7b]">
                    <BarChart3 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">{point.period}</p>
                    <p className="text-sm text-slate-400">Scenario: {scenario}</p>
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
