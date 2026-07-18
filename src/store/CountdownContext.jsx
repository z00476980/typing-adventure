import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react'
import { useAuth } from './AuthContext'

const CountdownContext = createContext(null)

export function CountdownProvider({ children }) {
  const { user, logout } = useAuth()
  const [totalSeconds, setTotalSeconds] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [isExpired, setIsExpired] = useState(false)
  const [configuredMinutes, setConfiguredMinutes] = useState(15)
  const [sessionId, setSessionId] = useState(null)
  const intervalRef = useRef(null)

  const stop = useCallback(() => {
    setIsRunning(false)
    clearInterval(intervalRef.current)
  }, [])

  useEffect(() => {
    if (!user) {
      stop()
      setTotalSeconds(0)
      setIsExpired(false)
      setSessionId(null)
      return
    }
    fetch('/api/session/start', {
      method: 'POST',
      headers: { Authorization: `Bearer ${user.token}` }
    }).then(r => r.json()).then(d => {
      if (d.locked) {
        setIsExpired(true)
        setIsRunning(false)
        setTotalSeconds(0)
        return
      }
      if (d.ok) {
        setSessionId(d.sessionId)
        const expiresAt = new Date(d.expiresAt).getTime()
        const now = Date.now()
        const remaining = Math.max(0, Math.floor((expiresAt - now) / 1000))
        if (remaining <= 0) {
          setIsExpired(true)
          setIsRunning(false)
          setTotalSeconds(0)
        } else {
          setTotalSeconds(remaining)
          setIsRunning(true)
          setIsExpired(false)
        }
      }
    }).catch(() => {
      setTotalSeconds(15 * 60)
      setIsRunning(true)
    })
  }, [user?.userId])

  useEffect(() => {
    if (!isRunning) {
      clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(() => {
      setTotalSeconds(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current)
          setIsRunning(false)
          setIsExpired(true)
          if (sessionId) {
            fetch('/api/session/lock', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user?.token}` },
              body: JSON.stringify({ sessionId })
            }).catch(() => {})
          }
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [isRunning, sessionId])

  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  return (
    <CountdownContext.Provider value={{ totalSeconds, minutes, seconds, formatted, isRunning, isExpired, configuredMinutes, sessionId }}>
      {children}
    </CountdownContext.Provider>
  )
}

export function useCountdown() {
  const ctx = useContext(CountdownContext)
  if (!ctx) throw new Error('useCountdown must be used within CountdownProvider')
  return ctx
}
