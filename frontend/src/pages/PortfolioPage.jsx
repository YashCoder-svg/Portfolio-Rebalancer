import { useEffect, useState } from 'react'
import AssetForm from '../components/AssetForm'
import PageHeader from '../components/PageHeader'
import PortfolioTable from '../components/PortfolioTable'
import SectionCard from '../components/SectionCard'
import Spinner from '../components/Spinner'
import { useToast } from '../components/ToastProvider'
import TransactionsTable from '../components/TransactionsTable'
import {
  createAsset,
  deleteAsset,
  fetchDashboard,
  fetchTransactions,
  getErrorMessage,
  trackAffiliateClick,
  updateAsset,
} from '../lib/api'

function PortfolioPage() {
  const toast = useToast()
  const [dashboard, setDashboard] = useState({ assets: [] })
  const [transactions, setTransactions] = useState([])
  const [editingAsset, setEditingAsset] = useState(null)
  const [loading, setLoading] = useState(true)
  const [assetLoading, setAssetLoading] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState({ search: '', type: 'all', category: 'all' })

  const loadData = async () => {
    setLoading(true)
    try {
      const [dashboardData, transactionData] = await Promise.all([fetchDashboard(), fetchTransactions()])
      setDashboard(dashboardData)
      setTransactions(transactionData?.value ?? transactionData)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to load portfolio workspace.'))
      toast.push('Portfolio data could not be loaded.', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleAssetSubmit = async (payload) => {
    setAssetLoading(true)
    setError('')
    try {
      if (editingAsset) {
        await updateAsset(editingAsset.id, payload)
        setEditingAsset(null)
      } else {
        await createAsset(payload)
      }
      await loadData()
      toast.push(editingAsset ? 'Asset updated.' : 'Asset created.')
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to save asset.'))
      toast.push('Asset save failed.', 'error')
    } finally {
      setAssetLoading(false)
    }
  }

  const handleDeleteAsset = async (assetId) => {
    try {
      await deleteAsset(assetId)
      await loadData()
      toast.push('Asset deleted.')
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to delete asset.'))
      toast.push('Delete failed.', 'error')
    }
  }

  const handleAffiliate = async (broker, destinationUrl) => {
    try {
      const response = await trackAffiliateClick({
        broker,
        context: 'portfolio_page',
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
        eyebrow="Portfolio Operations"
        title="Manage holdings and transaction flow."
        description="Track live positions, update target holdings, and review every recorded buy or sell event from a dedicated operations workspace."
        actions={
          <>
            <button type="button" className="btn-secondary" onClick={() => handleAffiliate('groww', 'https://groww.in')}>
              Invest with Groww
            </button>
            <button type="button" className="btn-secondary" onClick={() => handleAffiliate('zerodha', 'https://zerodha.com')}>
              Invest with Zerodha
            </button>
          </>
        }
      />

      {error ? <div className="error-banner">{error}</div> : null}

      <SectionCard title="Holdings Book" subtitle="Create or edit current positions. Each new asset automatically seeds an opening buy transaction." className="premium-panel">
        {loading ? (
          <div className="flex items-center gap-3 text-sm text-slate-400">
            <Spinner />
            Loading holdings...
          </div>
        ) : (
          <>
            <AssetForm onSubmit={handleAssetSubmit} editingAsset={editingAsset} onCancel={() => setEditingAsset(null)} loading={assetLoading} />
            <div className="mt-6">
              <PortfolioTable assets={dashboard.assets} onEdit={setEditingAsset} onDelete={handleDeleteAsset} />
            </div>
          </>
        )}
      </SectionCard>

      <TransactionsTable transactions={transactions} filter={filter} onFilterChange={setFilter} />
    </div>
  )
}

export default PortfolioPage
