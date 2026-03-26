import { Info } from 'lucide-react'
import MotionCard from './MotionCard'

const toneMap = {
  Low: 'from-emerald-400 to-emerald-200',
  Medium: 'from-amber-400 to-amber-200',
  High: 'from-rose-500 to-orange-300',
}

const fillMap = {
  Low: '33%',
  Medium: '66%',
  High: '100%',
}

function RiskMeter({ level = 'Low' }) {
  return (
    <MotionCard className="premium-panel p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Risk Meter</p>
        <div className="group relative">
          <div className="rounded-full border border-white/10 p-2 text-slate-400">
            <Info className="h-3.5 w-3.5" />
          </div>
          <div className="pointer-events-none absolute right-0 top-[calc(100%+0.5rem)] hidden w-60 rounded-2xl border border-white/10 bg-[#0d141e] p-3 text-xs leading-5 text-slate-300 shadow-[0_18px_50px_rgba(0,0,0,0.28)] group-hover:block">
            Calculated using volatility plus allocation imbalance across your current holdings.
          </div>
        </div>
      </div>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/8">
        <div className={`h-full rounded-full bg-gradient-to-r ${toneMap[level] ?? toneMap.Low}`} style={{ width: fillMap[level] ?? fillMap.Low }} />
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-sm text-slate-400">Portfolio stress level</span>
        <span className="text-sm font-semibold text-white">{level}</span>
      </div>
    </MotionCard>
  )
}

export default RiskMeter
