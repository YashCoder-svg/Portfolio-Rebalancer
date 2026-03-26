import { useEffect, useMemo, useState } from 'react'

const emptyState = {
  name: '',
  symbol: '',
  asset_type: 'stock',
  category: 'stocks',
  quantity: '',
  buy_price: '',
  purchase_date: '',
  notes: '',
}

function AssetForm({ onSubmit, editingAsset, onCancel, loading }) {
  const [form, setForm] = useState(emptyState)
  const isEditing = useMemo(() => Boolean(editingAsset), [editingAsset])

  useEffect(() => {
    if (!editingAsset) {
      setForm(emptyState)
      return
    }

    setForm({
      name: editingAsset.name,
      symbol: editingAsset.symbol,
      asset_type: editingAsset.asset_type,
      category: editingAsset.category,
      quantity: String(editingAsset.quantity),
      buy_price: String(editingAsset.buy_price),
      purchase_date: editingAsset.purchase_date,
      notes: editingAsset.notes ?? '',
    })
  }, [editingAsset])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    await onSubmit({
      ...form,
      quantity: Number(form.quantity),
      buy_price: Number(form.buy_price),
    })
    if (!isEditing) {
      setForm(emptyState)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <div>
        <label className="label">Asset name</label>
        <input className="field" name="name" value={form.name} onChange={handleChange} placeholder="Apple Inc." required />
      </div>
      <div>
        <label className="label">Ticker / symbol</label>
        <input className="field" name="symbol" value={form.symbol} onChange={handleChange} placeholder="AAPL or BTC-USD" required />
      </div>
      <div>
        <label className="label">Asset type</label>
        <select className="field" name="asset_type" value={form.asset_type} onChange={handleChange}>
          <option value="stock">Stock</option>
          <option value="crypto">Crypto</option>
          <option value="mutual_fund">Mutual fund</option>
          <option value="gold">Gold</option>
          <option value="cash">Cash</option>
        </select>
      </div>
      <div>
        <label className="label">Category</label>
        <select className="field" name="category" value={form.category} onChange={handleChange}>
          <option value="stocks">Stocks</option>
          <option value="crypto">Crypto</option>
          <option value="mutual_fund">Mutual fund</option>
          <option value="gold">Gold</option>
          <option value="cash">Cash</option>
        </select>
      </div>
      <div>
        <label className="label">Quantity</label>
        <input className="field" name="quantity" type="number" min="0" step="any" value={form.quantity} onChange={handleChange} required />
      </div>
      <div>
        <label className="label">Buy price</label>
        <input className="field" name="buy_price" type="number" min="0" step="any" value={form.buy_price} onChange={handleChange} required />
      </div>
      <div>
        <label className="label">Purchase date</label>
        <input className="field" name="purchase_date" type="date" value={form.purchase_date} onChange={handleChange} required />
      </div>
      <div>
        <label className="label">Notes</label>
        <input className="field" name="notes" value={form.notes} onChange={handleChange} placeholder="Optional notes" />
      </div>
      <div className="flex flex-wrap gap-3 pt-2 md:col-span-2 xl:col-span-4">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Saving...' : isEditing ? 'Update Asset' : 'Add Asset'}
        </button>
        {isEditing ? (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel Edit
          </button>
        ) : null}
      </div>
    </form>
  )
}

export default AssetForm
