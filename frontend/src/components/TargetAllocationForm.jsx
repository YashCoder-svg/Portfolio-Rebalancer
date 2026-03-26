import { useEffect, useState } from 'react'

const defaultTargets = [
  { category: 'stocks', percentage: 50 },
  { category: 'crypto', percentage: 20 },
  { category: 'mutual_fund', percentage: 20 },
  { category: 'gold', percentage: 10 },
]

function TargetAllocationForm({ targets, onSave, loading }) {
  const [items, setItems] = useState(defaultTargets)

  useEffect(() => {
    if (targets?.length) {
      setItems(targets.map((item) => ({ category: item.category, percentage: item.percentage })))
    }
  }, [targets])

  const updateValue = (index, value) => {
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, percentage: Number(value) } : item,
      ),
    )
  }

  const total = items.reduce((sum, item) => sum + Number(item.percentage || 0), 0)

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSave(items)
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {items.map((item, index) => (
          <div key={item.category}>
            <label className="label capitalize">{item.category.replace('_', ' ')}</label>
            <input
              className="field"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={item.percentage}
              onChange={(event) => updateValue(index, event.target.value)}
            />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className={`text-sm font-semibold ${Math.abs(total - 100) < 0.01 ? 'text-[#8a6a37] dark:text-[#d5b57a]' : 'text-[#876732] dark:text-[#e0c48e]'}`}>
          Total allocation: {total.toFixed(2)}%
        </p>
        <button type="submit" className="btn-primary" disabled={loading || Math.abs(total - 100) > 0.01}>
          {loading ? 'Saving...' : 'Save Targets'}
        </button>
      </div>
    </form>
  )
}

export default TargetAllocationForm
