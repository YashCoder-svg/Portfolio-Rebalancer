import { Target } from 'lucide-react'
import AnimatedCounter from './AnimatedCounter'

function currency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value ?? 0)
}

function GoalProgress({ currentValue, goalValue }) {
  const progress = goalValue > 0 ? Math.min((currentValue / goalValue) * 100, 100) : 0

  return (
    <div className="premium-panel p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-[#4fd1c5]/12 p-3 text-[#6de6db]">
            <Target className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Goal Tracking</p>
            <p className="text-sm text-slate-300">Progress toward your target corpus</p>
          </div>
        </div>
        <span className="text-sm font-semibold text-white">
          <AnimatedCounter value={progress} formatter={(item) => `${Math.round(item)}%`} />
        </span>
      </div>
      <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/8">
        <div className="h-full rounded-full bg-gradient-to-r from-[#4fd1c5] via-[#3b82f6] to-[#f5b95c]" style={{ width: `${progress}%` }} />
      </div>
      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="text-slate-400">{currency(currentValue)}</span>
        <span className="text-slate-200">Goal {currency(goalValue)}</span>
      </div>
    </div>
  )
}

export default GoalProgress
