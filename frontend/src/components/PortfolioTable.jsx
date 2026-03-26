import { Pencil, Trash2 } from 'lucide-react'
import EmptyState from './EmptyState'

function currency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value ?? 0)
}

function PortfolioTable({ assets, onEdit, onDelete }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200/70 dark:border-white/10">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-950/[0.04] text-slate-500 dark:bg-white/6 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3 font-semibold">Asset</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Qty</th>
              <th className="px-4 py-3 font-semibold">Buy</th>
              <th className="px-4 py-3 font-semibold">Current</th>
              <th className="px-4 py-3 font-semibold">P/L</th>
              <th className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 bg-white/80 dark:divide-white/8 dark:bg-slate-950/20">
            {assets.length ? (
              assets.map((asset) => (
                <tr key={asset.id} className="transition hover:bg-white/[0.03]">
                  <td className="px-4 py-4">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{asset.name}</p>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">{asset.symbol}</p>
                  </td>
                  <td className="px-4 py-4 capitalize text-slate-600 dark:text-slate-300">{asset.category.replace('_', ' ')}</td>
                  <td className="px-4 py-4 text-slate-600 dark:text-slate-300">{asset.quantity}</td>
                  <td className="px-4 py-4 text-slate-600 dark:text-slate-300">{currency(asset.buy_price)}</td>
                  <td className="px-4 py-4 text-slate-600 dark:text-slate-300">{currency(asset.current_price)}</td>
                  <td className={`px-4 py-4 font-semibold ${asset.gain_loss >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {currency(asset.gain_loss)} ({asset.gain_loss_pct}%)
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex gap-2">
                      <button type="button" className="btn-secondary px-3 py-2" onClick={() => onEdit(asset)}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" className="btn-secondary px-3 py-2 text-rose-600 dark:text-rose-300" onClick={() => onDelete(asset.id)}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="px-4 py-10">
                  <EmptyState
                    title="No holdings yet"
                    description="Add your first investment holding to start tracking allocation drift, AI insights, and performance metrics."
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default PortfolioTable
