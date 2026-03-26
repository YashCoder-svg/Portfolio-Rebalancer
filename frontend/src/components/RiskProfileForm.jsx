import { useState } from 'react'

const initialState = {
  age: 30,
  income_level: 'high',
  risk_tolerance: 'moderate',
}

function RiskProfileForm({ onGenerate, suggestion, loading }) {
  const [form, setForm] = useState(initialState)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: name === 'age' ? Number(value) : value }))
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onGenerate(form)
        }}
        className="grid gap-4 md:grid-cols-3"
      >
        <div>
          <label className="label">Age</label>
          <input className="field" type="number" name="age" min="18" max="100" value={form.age} onChange={handleChange} />
        </div>
        <div>
          <label className="label">Income level</label>
          <select className="field" name="income_level" value={form.income_level} onChange={handleChange}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="very high">Very high</option>
          </select>
        </div>
        <div>
          <label className="label">Risk tolerance</label>
          <select className="field" name="risk_tolerance" value={form.risk_tolerance} onChange={handleChange}>
            <option value="conservative">Conservative</option>
            <option value="moderate">Moderate</option>
            <option value="aggressive">Aggressive</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Generating...' : 'Suggest Ideal Allocation'}
          </button>
        </div>
      </form>

      <div className="rounded-3xl bg-slate-950/[0.04] p-5 dark:bg-white/6">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">AI-style risk guidance</p>
        {suggestion ? (
          <>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {suggestion.recommended_allocations.map((item) => (
                <div key={item.category} className="rounded-2xl bg-white/90 p-4 dark:bg-slate-950/40">
                  <p className="text-sm capitalize text-slate-500 dark:text-slate-400">{item.category.replace('_', ' ')}</p>
                  <p className="mt-2 text-xl font-bold text-slate-950 dark:text-slate-50">{item.percentage}%</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">{suggestion.explanation}</p>
          </>
        ) : (
          <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
            Enter investor profile inputs to generate a recommended mix tuned for age, income capacity, and risk appetite.
          </p>
        )}
      </div>
    </div>
  )
}

export default RiskProfileForm
