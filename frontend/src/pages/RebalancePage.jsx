import { useEffect, useState } from 'react'
import FeatureGate from '../components/FeatureGate'
import InsightsPanel from '../components/InsightsPanel'
import PageHeader from '../components/PageHeader'
import RebalancePanel from '../components/RebalancePanel'
import RiskMeter from '../components/RiskMeter'
import SectionCard from '../components/SectionCard'
import Spinner from '../components/Spinner'
import { useToast } from '../components/ToastProvider'
import { fetchRebalancePlan, fetchSubscription, getErrorMessage, trackAffiliateClick } from '../lib/api'

function RebalancePage() {
  const toast = useToast()
  const [plan, setPlan] = useState({ breakdown: [], suggestions: [], alerts: [], ai_insights: [], risk_meter: 'Low' })
  const [subscription, setSubscription] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([fetchRebalancePlan(), fetchSubscription()])
      .then(([planData, subscriptionData]) => {
        setPlan(planData)
        setSubscription(subscriptionData)
      })
      .catch((requestError) => {
        setError(getErrorMessage(requestError, 'Unable to load rebalancing engine.'))
        toast.push('Rebalancing engine failed to load.', 'error')
      })
      .finally(() => setLoading(false))
  }, [])

  const handleAffiliate = async (broker, destinationUrl) => {
    try {
      const response = await trackAffiliateClick({
        broker,
        context: 'rebalance_page',
        destination_url: destinationUrl,
      })
      toast.push(`Opening ${broker} partner link.`)
      window.open(response.redirect_url, '_blank', 'noopener,noreferrer')
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to open broker link.'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Rebalance Intelligence"
        title="Understand not only what to do, but why."
        description="The rebalancing engine now explains target drift, market trend context, and short-term tax considerations before recommending action."
        actions={
          <>
            <button type="button" className="btn-secondary" onClick={() => handleAffiliate('groww', 'https://groww.in')}>
              Execute via Groww
            </button>
            <button type="button" className="btn-secondary" onClick={() => handleAffiliate('zerodha', 'https://zerodha.com')}>
              Execute via Zerodha
            </button>
          </>
        }
      />

      {error ? <div className="error-banner">{error}</div> : null}

      {loading ? (
        <div className="premium-panel flex items-center gap-3 p-8 text-sm text-slate-400">
          <Spinner />
          Loading rebalancing engine...
        </div>
      ) : (
        <>
          <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <SectionCard title="Suggested Moves" subtitle="Allocation drift, moving averages, and holding periods are all factored into the engine output." className="premium-panel">
              <RebalancePanel plan={plan} />
            </SectionCard>
            <div className="space-y-6">
              <RiskMeter level={plan.risk_meter} />
              <FeatureGate
                allowed={subscription?.feature_access?.ai_insights}
                title="AI insights are part of Pro."
                description="Upgrade to unlock detailed explanations for overweight categories, tax-aware timing, and market-sensitive rebalancing notes."
              >
                <InsightsPanel insights={plan.ai_insights} />
              </FeatureGate>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default RebalancePage
