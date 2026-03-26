import { createContext, useContext, useEffect, useState } from 'react'
import { fetchCurrentUser, loginUser, registerUser } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('spr_token')
    if (!token) {
      setLoading(false)
      return
    }

    fetchCurrentUser()
      .then(setUser)
      .catch(() => {
        localStorage.removeItem('spr_token')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = async (credentials) => {
    const tokenResponse = await loginUser(credentials)
    localStorage.setItem('spr_token', tokenResponse.access_token)
    const profile = await fetchCurrentUser()
    setUser(profile)
  }

  const register = async (payload) => {
    await registerUser(payload)
    await login({ email: payload.email, password: payload.password })
  }

  const logout = () => {
    localStorage.removeItem('spr_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
