import { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import PricingCard from '../components/PricingCard'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/ToastProvider'
import { activatePlan, createCheckoutSession, fetchPlans, fetchSubscription, getErrorMessage } from '../lib/api'

function PricingPage() {
  const { user } = useAuth()
  const toast = useToast()
  const [plans, setPlans] = useState([])
  const [subscription, setSubscription] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchPlans().then(setPlans).catch(() => {})
    if (user) {
      fetchSubscription().then(setSubscription).catch(() => {})
    }
  }, [user])

  const handleSelect = async (planCode) => {
    setLoading(true)
    setError('')
    setMessage('')
    try {
      const checkout = await createCheckoutSession(planCode)
      const nextSubscription = await activatePlan(planCode)
      setSubscription(nextSubscription)
      setMessage(checkout.message)
      toast.push(planCode === 'pro_monthly' ? 'Pro activated in demo mode.' : 'Moved to Free plan.')
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to update subscription.'))
      toast.push('Subscription update failed.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Monetization"
        title="Choose the plan that fits your investing discipline."
        description="Free keeps the core tracker accessible. Pro unlocks AI insight generation, tax-aware rebalancing, advanced analytics, scenario simulation, and premium reports."
      />

      {error ? <div className="error-banner">{error}</div> : null}
      {message ? <div className="success-banner">{message}</div> : null}

      <div className="grid gap-6 xl:grid-cols-2">
        {plans.map((plan) => (
          <PricingCard
            key={plan.code}
            plan={plan}
            currentPlan={subscription?.plan_code}
            loading={loading}
            onSelect={handleSelect}
          />
        ))}
      </div>

      <div className="premium-panel overflow-hidden">
        <div className="grid grid-cols-3 border-b border-white/8 bg-white/[0.03] px-6 py-4 text-sm font-semibold text-white">
          <span>Capability</span>
          <span>Free</span>
          <span>Pro</span>
        </div>
        {[
          ['AI insights', 'Locked', 'Included'],
          ['Simulation mode', 'Locked', 'Included'],
          ['Advanced analytics', 'Limited', 'Included'],
          ['Premium PDF reports', 'No', 'Yes'],
        ].map(([label, freeValue, proValue]) => (
          <div key={label} className="grid grid-cols-3 border-b border-white/6 px-6 py-4 text-sm text-slate-300 last:border-b-0">
            <span className="font-medium text-white">{label}</span>
            <span>{freeValue}</span>
            <span className="text-[#f5cb83]">{proValue}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default PricingPage
