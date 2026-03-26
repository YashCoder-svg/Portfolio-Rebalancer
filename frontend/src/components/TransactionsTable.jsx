function currency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value ?? 0)
}

function TransactionsTable({ transactions, filter, onFilterChange }) {
  const categories = ['all', ...new Set(transactions.map((item) => item.asset_category))]

  const filtered = transactions.filter((item) => {
    if (filter.type !== 'all' && item.transaction_type !== filter.type) {
      return false
    }
    if (filter.category !== 'all' && item.asset_category !== filter.category) {
      return false
    }
    const search = filter.search.trim().toLowerCase()
    if (!search) {
      return true
    }
    return [item.asset_name, item.asset_symbol, item.notes]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(search))
  })

  return (
    <div className="premium-panel p-5">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-lg font-semibold text-white">Transaction History</p>
          <p className="text-sm text-slate-400">Buy and sell records with category-level filtering.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <input
            className="field min-w-[220px]"
            placeholder="Search symbol or note"
            value={filter.search}
            onChange={(event) => onFilterChange((current) => ({ ...current, search: event.target.value }))}
          />
          <select className="field" value={filter.type} onChange={(event) => onFilterChange((current) => ({ ...current, type: event.target.value }))}>
            <option value="all">All types</option>
            <option value="buy">Buy</option>
            <option value="sell">Sell</option>
            <option value="dividend">Dividend</option>
          </select>
          <select className="field" value={filter.category} onChange={(event) => onFilterChange((current) => ({ ...current, category: event.target.value }))}>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === 'all' ? 'All categories' : item.replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Asset</th>
              <th className="px-4 py-3 font-semibold">Type</th>
              <th className="px-4 py-3 font-semibold">Qty</th>
              <th className="px-4 py-3 font-semibold">Price</th>
              <th className="px-4 py-3 font-semibold">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/6">
            {filtered.length ? (
              filtered.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-4 text-slate-300">{item.transaction_date}</td>
                  <td className="px-4 py-4">
                    <p className="font-semibold text-white">{item.asset_name}</p>
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{item.asset_symbol}</p>
                  </td>
                  <td className="px-4 py-4 capitalize text-slate-300">{item.transaction_type}</td>
                  <td className="px-4 py-4 text-slate-300">{item.quantity}</td>
                  <td className="px-4 py-4 text-slate-300">{currency(item.price)}</td>
                  <td className="px-4 py-4 text-slate-400">{item.notes || 'No notes'}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-slate-500">
                  No transactions match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default TransactionsTable
