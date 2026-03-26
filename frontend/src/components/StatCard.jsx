import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import AnimatedCounter from './AnimatedCounter'
import MotionCard from './MotionCard'

function defaultFormatter(value) {
  return Math.round(value).toLocaleString('en-IN')
}

function StatCard({ label, value, tone = 'default', helper, delta, formatter = defaultFormatter, prefix = '', suffix = '' }) {
  const toneClass = {
    default: 'from-[#1c2b3d] to-[#111822]',
    positive: 'from-[#153328] to-[#101823]',
    warning: 'from-[#352315] to-[#111822]',
  }[tone]

  const isNumeric = typeof value === 'number'
  const isPositive = Number(delta) >= 0

  return (
    <MotionCard className={`rounded-3xl bg-gradient-to-br p-[1px] ${toneClass}`}>
      <div className="rounded-[calc(1.5rem-1px)] bg-[#0c131c]/92 p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">{label}</p>
        <div className="mt-3 flex items-end justify-between gap-3">
          <p className="text-3xl font-bold tracking-tight text-white">
            {isNumeric ? (
              <>
                {prefix}
                <AnimatedCounter value={value} formatter={formatter} />
                {suffix}
              </>
            ) : (
              value
            )}
          </p>
          {delta !== undefined ? (
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${isPositive ? 'bg-emerald-500/12 text-emerald-300' : 'bg-rose-500/12 text-rose-300'}`}>
              {isPositive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
              {isPositive ? '+' : ''}
              {Number(delta).toFixed(1)}%
            </span>
          ) : null}
        </div>
        {helper ? <p className="mt-2 text-sm text-slate-400">{helper}</p> : null}
      </div>
    </MotionCard>
  )
}

export default StatCard
