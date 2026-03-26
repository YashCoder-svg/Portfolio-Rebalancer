import { Download, Plus, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

function QuickActionBar({ onExport, onAddAsset }) {
  const navigate = useNavigate()

  return (
    <div className="premium-panel grid gap-3 p-4 sm:grid-cols-3">
      <button type="button" className="quick-action" onClick={onAddAsset}>
        <Plus className="h-4 w-4" />
        Add Asset
      </button>
      <button type="button" className="quick-action" onClick={() => navigate('/rebalance')}>
        <Sparkles className="h-4 w-4" />
        Rebalance
      </button>
      <button type="button" className="quick-action" onClick={onExport}>
        <Download className="h-4 w-4" />
        Export Report
      </button>
    </div>
  )
}

export default QuickActionBar
