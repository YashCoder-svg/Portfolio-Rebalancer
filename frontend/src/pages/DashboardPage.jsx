import { Download, RefreshCcw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AnalyticsChart from '../components/AnalyticsChart'
import FeatureGate from '../components/FeatureGate'
import GoalProgress from '../components/GoalProgress'
import InsightsPanel from '../components/InsightsPanel'
import LoadingSkeleton from '../components/LoadingSkeleton'
import PageHeader from '../components/PageHeader'
import QuickActionBar from '../components/QuickActionBar'
import RiskMeter from '../components/RiskMeter'
import SectionCard from '../components/SectionCard'
import StatCard from '../components/StatCard'
import { useToast } from '../components/ToastProvider'
import {
  fetchAnalytics,
  fetchDashboard,
  fetchRebalancePlan,
  fetchSubscription,
  getErrorMessage,
} from '../lib/api'

function currency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value ?? 0)
}

function DashboardPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const [rangeKey, setRangeKey] = useState('1m')
  const [dashboard, setDashboard] = useState({ total_value: 0, profit_loss: 0, profit_loss_pct: 0, allocation: [], assets: [] })
  const [plan, setPlan] = useState({ suggestions: [], ai_insights: [], risk_meter: 'Low' })
  const [analytics, setAnalytics] = useState({ metrics: [], history: [], risk_level: 'Low' })
  const [subscription, setSubscription] = useState(null)
  const [pageLoading, setPageLoading] = useState(true)
  const [error, setError] = useState('')
  const [goalValue, setGoalValue] = useState(() => Number(localStorage.getItem('spr_goal_value') ?? 100000))

  const loadPage = async (selectedRange = rangeKey) => {
    setPageLoading(true)
    setError('')
    try {
      const [dashboardData, planData, analyticsData, subscriptionData] = await Promise.all([
        fetchDashboard(),
        fetchRebalancePlan(),
        fetchAnalytics(selectedRange),
        fetchSubscription(),
      ])
      setDashboard(dashboardData)
      setPlan(planData)
      setAnalytics(analyticsData)
      setSubscription(subscriptionData)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to load dashboard data.'))
      toast.push('Dashboard refresh failed.', 'error')
    } finally {
      setPageLoading(false)
    }
  }

  useEffect(() => {
    loadPage(rangeKey)
  }, [rangeKey])

  const growthTone = dashboard.profit_loss >= 0 ? 'positive' : 'warning'
  const enhancedInsights = useMemo(() => {
    const next = [...plan.ai_insights]
    const mostDrifted = [...(plan.breakdown ?? [])].sort((left, right) => Math.abs(right.deviation_percentage) - Math.abs(left.deviation_percentage))[0]
    if (mostDrifted && Math.abs(mostDrifted.deviation_percentage) > 5) {
      next.unshift(
        `${mostDrifted.category.replace('_', ' ')} allocation is ${Math.abs(mostDrifted.deviation_percentage).toFixed(1)}% away from target, which is increasing portfolio imbalance risk.`,
      )
    }

    const shortTermAsset = (dashboard.assets ?? []).find((asset) => {
      const purchaseDate = new Date(asset.purchase_date)
      const diffDays = Math.ceil((Date.now() - purchaseDate.getTime()) / (1000 * 60 * 60 * 24))
      return diffDays < 365
    })
    if (shortTermAsset) {
      const purchaseDate = new Date(shortTermAsset.purchase_date)
      const diffDays = Math.ceil((Date.now() - purchaseDate.getTime()) / (1000 * 60 * 60 * 24))
      const daysLeft = Math.max(365 - diffDays, 0)
      next.push(`Holding ${shortTermAsset.name} for ${daysLeft} more days may help avoid short-term tax treatment.`)
    }

    const buySignal = (plan.suggestions ?? []).find((item) => item.action === 'buy')
    if (buySignal) {
      next.push(`${buySignal.category.replace('_', ' ')} looks suitable for gradual buying based on target drift and the current market note.`)
    }

    return [...new Set(next)].slice(0, 4)
  }, [dashboard.assets, plan.ai_insights, plan.breakdown, plan.suggestions])

  const setGoal = () => {
    const next = window.prompt('Set your portfolio goal in INR', String(goalValue))
    if (!next) return
    const parsed = Number(next)
    if (Number.isFinite(parsed) && parsed > 0) {
      setGoalValue(parsed)
      localStorage.setItem('spr_goal_value', String(parsed))
      toast.push('Goal updated successfully.')
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Executive Dashboard"
        title="Operate your portfolio like a modern fintech desk."
        description="A premium control room for valuation, advanced analytics, AI insight generation, allocation drift, and monetization-ready product surfaces."
        actions={
          <>
            <button type="button" className="btn-secondary" onClick={() => loadPage(rangeKey)}>
              <RefreshCcw className="mr-2 h-4 w-4" />
              Refresh
            </button>
            <button type="button" className="btn-secondary" onClick={() => window.print()}>
              <Download className="mr-2 h-4 w-4" />
              Export Report
            </button>
          </>
        }
      />

      {error ? <div className="error-banner">{error}</div> : null}

      <QuickActionBar
        onExport={() => {
          window.print()
          toast.push('Report export started.')
        }}
        onAddAsset={() => navigate('/portfolio')}
      />

      {pageLoading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <LoadingSkeleton key={item} className="h-36" />
          ))}
        </div>
      ) : (
        <>
          <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Portfolio Value" value={dashboard.total_value} prefix="Rs " formatter={(item) => Math.round(item).toLocaleString('en-IN')} helper="Marked-to-market value" delta={2.3} />
            <StatCard label="Profit / Loss" value={dashboard.profit_loss} prefix="Rs " formatter={(item) => Math.round(item).toLocaleString('en-IN')} helper={`${dashboard.profit_loss_pct}% total return`} tone={growthTone} delta={dashboard.profit_loss_pct} />
            <StatCard label="Rebalance Moves" value={plan.suggestions.length} helper="Actionable allocation suggestions" delta={-1.1} />
            <StatCard label="Risk Level" value={analytics.risk_level} helper="Derived from volatility + drift context" tone="warning" />
          </section>

          <div className="flex flex-wrap gap-3">
            {['1w', '1m', '1y'].map((item) => (
              <button key={item} type="button" className={`btn-secondary ${rangeKey === item ? 'ring-2 ring-[#f5b95c]/50' : ''}`} onClick={() => setRangeKey(item)}>
                {item.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
            <GoalProgress currentValue={dashboard.total_value} goalValue={goalValue} />
            <SectionCard
              title="Goal Controls"
              subtitle="Use a target corpus to keep the dashboard focused on progress, not just current value."
              action={<button type="button" className="btn-secondary" onClick={setGoal}>Set Goal</button>}
              className="premium-panel"
            >
              <p className="text-sm leading-6 text-slate-300">
                Your progress bar updates instantly and makes the dashboard feel more outcome-driven for real users and recruiters reviewing the project.
              </p>
            </SectionCard>
          </div>

          <AnalyticsChart data={analytics.history} />

          <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
            <SectionCard title="Advanced Analytics" subtitle="CAGR, volatility, Sharpe ratio, and drawdown are surfaced as premium-grade portfolio metrics." className="premium-panel">
              <div className="grid gap-4 md:grid-cols-2">
                {analytics.metrics.map((metric) => (
                  <div key={metric.label} className="rounded-3xl border border-white/8 bg-white/[0.03] p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">{metric.label}</p>
                    <p className="mt-3 text-3xl font-bold text-white">
                      {metric.label === 'Sharpe Ratio' ? metric.value : `${metric.value}%`}
                    </p>
                    <p className="mt-2 text-sm text-slate-400">{metric.description}</p>
                  </div>
                ))}
              </div>
            </SectionCard>

            <div className="space-y-6">
              <RiskMeter level={plan.risk_meter} />
              <FeatureGate
                allowed={subscription?.feature_access?.ai_insights}
                title="Premium AI insights are locked."
                description="Upgrade to Pro to unlock guided explanations for drift, tax timing, and moving-average context."
              >
                <InsightsPanel insights={enhancedInsights} />
              </FeatureGate>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default DashboardPage
