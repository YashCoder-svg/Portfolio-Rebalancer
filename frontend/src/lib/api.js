import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('spr_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('spr_token')
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error, fallback = 'Something went wrong.') {
  const detail = error?.response?.data?.detail

  if (typeof detail === 'string' && detail.trim()) {
    return detail
  }

  if (Array.isArray(detail) && detail.length) {
    return detail
      .map((item) => {
        if (typeof item === 'string') {
          return item
        }
        if (item?.msg) {
          return item.msg
        }
        return null
      })
      .filter(Boolean)
      .join(', ')
  }

  if (error?.message) {
    return error.message
  }

  return fallback
}

export async function loginUser(credentials) {
  const { data } = await api.post('/login', credentials)
  return data
}

export async function registerUser(payload) {
  const { data } = await api.post('/register', payload)
  return data
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/me')
  return data
}

export async function fetchDashboard() {
  const { data } = await api.get('/portfolio/dashboard')
  return data
}

export async function fetchAssets() {
  const { data } = await api.get('/portfolio')
  return data
}

export async function createAsset(payload) {
  const { data } = await api.post('/portfolio', payload)
  return data
}

export async function updateAsset(assetId, payload) {
  const { data } = await api.put(`/portfolio/${assetId}`, payload)
  return data
}

export async function deleteAsset(assetId) {
  const { data } = await api.delete(`/portfolio/${assetId}`)
  return data
}

export async function fetchTargets() {
  const { data } = await api.get('/portfolio/targets')
  return data
}

export async function updateTargets(payload) {
  const { data } = await api.put('/portfolio/targets', payload)
  return data
}

export async function fetchRebalancePlan() {
  const { data } = await api.get('/rebalance')
  return data
}

export async function fetchRiskProfileSuggestion(payload) {
  const { data } = await api.post('/rebalance/risk-profile', payload)
  return data
}

export async function fetchSimulation() {
  const { data } = await api.get('/rebalance/simulation')
  return data
}

export async function fetchSimulationScenario(scenario = 'base') {
  const { data } = await api.get('/rebalance/simulation', { params: { scenario } })
  return data
}

export async function fetchAlerts() {
  const { data } = await api.get('/alerts')
  return data
}

export async function markAlertRead(alertId) {
  const { data } = await api.patch(`/alerts/${alertId}/read`)
  return data
}

export async function fetchTransactions() {
  const { data } = await api.get('/portfolio/transactions')
  return data
}

export async function fetchAnalytics(rangeKey = '1m') {
  const { data } = await api.get('/analytics/overview', { params: { range_key: rangeKey } })
  return data
}

export async function fetchPlans() {
  const { data } = await api.get('/billing/plans')
  return data
}

export async function fetchSubscription() {
  const { data } = await api.get('/billing/subscription')
  return data
}

export async function createCheckoutSession(planCode, provider = 'demo') {
  const { data } = await api.post('/billing/checkout', { plan_code: planCode, provider })
  return data
}

export async function activatePlan(planCode) {
  const { data } = await api.post(`/billing/activate/${planCode}`)
  return data
}

export async function fetchSettings() {
  const { data } = await api.get('/settings')
  return data
}

export async function updateSettings(payload) {
  const { data } = await api.put('/settings', payload)
  return data
}

export async function trackAffiliateClick(payload) {
  const { data } = await api.post('/affiliate/click', payload)
  return data
}

export default api
