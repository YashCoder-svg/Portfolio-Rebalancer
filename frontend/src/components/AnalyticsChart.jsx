import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import MotionCard from './MotionCard'

function currency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value ?? 0)
}

function AnalyticsChart({ data }) {
  return (
    <MotionCard className="premium-panel p-5">
      <div className="mb-4">
        <p className="text-lg font-semibold text-white">Performance Timeline</p>
        <p className="text-sm text-slate-400">Portfolio growth compared with a benchmark reference path.</p>
      </div>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="portfolioTimeline" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4fd1c5" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#4fd1c5" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="benchmarkTimeline" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f5b95c" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#f5b95c" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.12} />
            <XAxis dataKey="period" tickLine={false} axisLine={false} stroke="#94a3b8" />
            <YAxis tickFormatter={(value) => `Rs ${Math.round(value / 1000)}k`} tickLine={false} axisLine={false} stroke="#94a3b8" />
            <Tooltip
              formatter={(value, name) => [currency(value), name === 'portfolio_value' ? 'Portfolio' : 'Benchmark']}
              contentStyle={{ background: '#0d141e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16 }}
              labelStyle={{ color: '#e2e8f0' }}
            />
            <Legend formatter={(value) => (value === 'portfolio_value' ? 'Portfolio' : 'Benchmark')} />
            <Area isAnimationActive animationDuration={900} type="monotone" dataKey="portfolio_value" stroke="#4fd1c5" fill="url(#portfolioTimeline)" strokeWidth={2.5} />
            <Area isAnimationActive animationDuration={1100} type="monotone" dataKey="benchmark_value" stroke="#f5b95c" fill="url(#benchmarkTimeline)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </MotionCard>
  )
}

export default AnalyticsChart
