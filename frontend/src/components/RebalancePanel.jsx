import { ArrowDownCircle, ArrowUpCircle, PauseCircle, PlayCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import MotionCard from './MotionCard'

function currency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value ?? 0)
}

function RebalancePanel({ plan }) {
  const navigate = useNavigate()

  const iconForAction = (action) => {
    if (action === 'buy') return <ArrowUpCircle className="h-4 w-4 text-emerald-300" />
    if (action === 'sell') return <ArrowDownCircle className="h-4 w-4 text-rose-300" />
    return <PauseCircle className="h-4 w-4 text-amber-300" />
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
      <div className="space-y-3">
        {plan.breakdown.map((item) => (
          <MotionCard key={item.category} className="rounded-3xl bg-slate-950/[0.04] p-4 dark:bg-white/6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-base font-semibold capitalize text-slate-900 dark:text-slate-100">
                  {item.category.replace('_', ' ')}
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Current {item.current_percentage}% vs target {item.target_percentage}%
                </p>
              </div>
              <p className={`text-sm font-semibold ${item.deviation_percentage >= 0 ? 'text-[#876732] dark:text-[#e0c48e]' : 'text-[#39557f] dark:text-[#b8c8e4]'}`}>
                {item.deviation_percentage > 0 ? '+' : ''}
                {item.deviation_percentage}%
              </p>
            </div>
          </MotionCard>
        ))}
      </div>

      <div className="space-y-3">
        {plan.suggestions.length ? (
          plan.suggestions.map((suggestion) => (
            <MotionCard key={`${suggestion.category}-${suggestion.action}`} className="rounded-3xl bg-slate-950/[0.04] p-5 dark:bg-white/6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 text-base font-semibold capitalize text-slate-900 dark:text-slate-100">
                    {iconForAction(suggestion.action)}
                    {suggestion.action.replaceAll('_', ' ')} {suggestion.category.replace('_', ' ')}
                  </p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{suggestion.reason}</p>
                </div>
                <div className="rounded-2xl bg-white/90 px-4 py-3 text-sm font-bold text-slate-950 dark:bg-slate-950/40 dark:text-slate-50">
                  {currency(suggestion.amount)}
                </div>
              </div>
              {suggestion.tax_note ? (
                <p className="mt-3 text-sm text-[#876732] dark:text-[#e0c48e]">{suggestion.tax_note}</p>
              ) : null}
              {suggestion.market_note ? (
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{suggestion.market_note}</p>
              ) : null}
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" className="btn-primary" onClick={() => navigate('/portfolio')}>
                  <PlayCircle className="mr-2 h-4 w-4" />
                  Rebalance Now
                </button>
                <button type="button" className="btn-secondary" onClick={() => navigate('/simulation')}>
                  Simulate First
                </button>
              </div>
            </MotionCard>
          ))
        ) : (
          <div className="rounded-3xl bg-slate-950/[0.04] p-5 text-sm text-slate-500 dark:bg-white/6 dark:text-slate-400">
            Your current portfolio is already close to target. No major rebalance action is needed right now.
          </div>
        )}
      </div>
    </div>
  )
}

export default RebalancePanel
