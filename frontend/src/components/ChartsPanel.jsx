import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const palette = ['#0f766e', '#f59e0b', '#2563eb', '#7c3aed', '#ef4444', '#64748b']

function currency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value ?? 0)
}

function ChartsPanel({ allocation, simulation }) {
  return (
    <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
      <div className="rounded-3xl bg-slate-950/[0.04] p-4 dark:bg-white/6">
        <p className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">Allocation mix</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={allocation} dataKey="value" nameKey="category" innerRadius={72} outerRadius={110} paddingAngle={4}>
                {allocation.map((entry, index) => (
                  <Cell key={entry.category} fill={palette[index % palette.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => currency(value)} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-950/[0.04] p-4 dark:bg-white/6">
        <p className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">Simulation outlook</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={simulation}>
              <defs>
                <linearGradient id="monthlyArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0f766e" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#0f766e" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="yearlyArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
              <XAxis dataKey="period" tickLine={false} axisLine={false} />
              <YAxis tickFormatter={(value) => `₹${Math.round(value / 1000)}k`} tickLine={false} axisLine={false} />
              <Tooltip formatter={(value) => currency(value)} />
              <Area type="monotone" dataKey="monthly_rebalance_value" stroke="#0f766e" fill="url(#monthlyArea)" strokeWidth={2.5} />
              <Area type="monotone" dataKey="yearly_rebalance_value" stroke="#f59e0b" fill="url(#yearlyArea)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export default ChartsPanel
