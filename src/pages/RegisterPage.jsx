import { useState } from 'react'
import { useAuth } from '../store/AuthContext'

export default function RegisterPage({ onSwitch }) {
  const { register } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password !== confirm) {
      setError('两次密码不一致')
      return
    }
    setBusy(true)
    try {
      await register(username, password)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-green-100 via-green-200 to-emerald-300 px-4">
      <div className="bg-white/90 backdrop-blur rounded-3xl shadow-xl p-8 w-full max-w-sm">
        <h1 className="text-3xl font-bold text-center text-green-700 mb-2">打字大冒险</h1>
        <p className="text-center text-green-600 mb-6">注册新账号</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            className="w-full px-4 py-3 rounded-xl border border-green-300 text-lg focus:outline-none focus:ring-2 focus:ring-green-400"
            placeholder="用户名"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
          <input
            type="password"
            className="w-full px-4 py-3 rounded-xl border border-green-300 text-lg focus:outline-none focus:ring-2 focus:ring-green-400"
            placeholder="密码（至少4位）"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          <input
            type="password"
            className="w-full px-4 py-3 rounded-xl border border-green-300 text-lg focus:outline-none focus:ring-2 focus:ring-green-400"
            placeholder="确认密码"
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
          />
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 bg-green-600 text-white text-lg font-bold rounded-xl hover:bg-green-700 disabled:opacity-50"
          >
            {busy ? '注册中...' : '注册'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-4">
          已有账号？{' '}
          <button className="text-green-600 underline" onClick={onSwitch}>
            登录
          </button>
        </p>
      </div>
    </div>
  )
}
