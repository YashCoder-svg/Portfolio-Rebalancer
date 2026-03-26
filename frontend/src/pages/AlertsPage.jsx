import { useEffect, useState } from 'react'
import AlertsList from '../components/AlertsList'
import PageHeader from '../components/PageHeader'
import SectionCard from '../components/SectionCard'
import { fetchAlerts, getErrorMessage, markAlertRead } from '../lib/api'

function AlertsPage() {
  const [alerts, setAlerts] = useState([])
  const [error, setError] = useState('')

  const loadAlerts = async () => {
    try {
      setAlerts(await fetchAlerts())
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to load alerts.'))
    }
  }

  useEffect(() => {
    loadAlerts()
  }, [])

  const handleMarkRead = async (alertId) => {
    try {
      await markAlertRead(alertId)
      await loadAlerts()
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to mark alert as read.'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Alert Center"
        title="Monitor drift, market shocks, and unread signals."
        description="This page keeps allocation drift alerts, crash-watch notices, and execution reminders in one operating inbox."
      />
      {error ? <div className="error-banner">{error}</div> : null}
      <SectionCard title="Notification Feed" subtitle="Unread alerts signal drift greater than 5% or trend stress detected by the engine." className="premium-panel">
        <AlertsList alerts={alerts} onMarkRead={handleMarkRead} />
      </SectionCard>
    </div>
  )
}

export default AlertsPage
