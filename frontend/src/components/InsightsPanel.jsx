import { Sparkles } from 'lucide-react'

function InsightsPanel({ insights = [] }) {
  return (
    <div className="premium-panel p-5">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-[#f5b95c]/12 p-3 text-[#f6ca7b]">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">AI Insights</p>
          <p className="text-sm text-slate-300">Machine-generated context for why the engine is acting.</p>
        </div>
      </div>
      <div className="mt-5 space-y-3">
        {insights.length ? (
          insights.map((item) => (
            <div key={item} className="rounded-2xl border border-white/8 bg-white/4 p-4 text-sm leading-6 text-slate-200">
              {item}
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-4 text-sm text-slate-400">
            AI insights will appear here after your next portfolio sync.
          </div>
        )}
      </div>
    </div>
  )
}

export default InsightsPanel
