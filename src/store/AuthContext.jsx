import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const AuthContext = createContext(null)

const API = '/api'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('auth')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (parsed.token && parsed.userId && parsed.username) {
          setUser(parsed)
        }
      } catch { /* ignore */ }
    }
    setLoading(false)
  }, [])

  const parseRes = useCallback(async (res) => {
    const text = await res.text()
    if (!text) throw new Error('服务器无响应，请确认后端已启动')
    try {
      return JSON.parse(text)
    } catch {
      throw new Error(`服务器返回异常 (${res.status})`)
    }
  }, [])

  const login = useCallback(async (username, password) => {
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })
    const data = await parseRes(res)
    if (!res.ok) throw new Error(data.error || '登录失败')
    setUser(data)
    localStorage.setItem('auth', JSON.stringify(data))
    return data
  }, [parseRes])

  const register = useCallback(async (username, password) => {
    const res = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })
    const data = await parseRes(res)
    if (!res.ok) throw new Error(data.error || '注册失败')
    setUser(data)
    localStorage.setItem('auth', JSON.stringify(data))
    return data
  }, [parseRes])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem('auth')
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
