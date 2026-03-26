import MotionCard from './MotionCard'

function PricingCard({ plan, currentPlan, loading, onSelect }) {
  const isCurrent = currentPlan === plan.code

  return (
    <MotionCard className={`pricing-card ${plan.code === 'pro_monthly' ? 'pricing-card--featured' : ''}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">{plan.name}</p>
          <h3 className="mt-2 text-3xl font-bold text-white">
            {plan.monthly_price_inr === 0 ? 'Free' : `Rs ${plan.monthly_price_inr}`}
            {plan.monthly_price_inr ? <span className="ml-2 text-base font-medium text-slate-400">/ month</span> : null}
          </h3>
        </div>
        {plan.code === 'pro_monthly' ? <span className="rounded-full bg-[#f5b95c]/14 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#f5cb83]">Most Popular</span> : null}
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-300">{plan.description}</p>
      <div className="mt-6 space-y-3">
        {plan.features.map((item) => (
          <div key={item} className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-slate-200">
            {item}
          </div>
        ))}
      </div>
      <button type="button" className="btn-primary mt-6 w-full" disabled={loading || isCurrent} onClick={() => onSelect(plan.code)}>
        {isCurrent ? 'Current Plan' : plan.cta_label}
      </button>
    </MotionCard>
  )
}

export default PricingCard
