import { useState } from 'react'
import { useAuth } from '../store/AuthContext'

const API = '/api'

export default function ChangePasswordPage({ onBack }) {
  const { user, logout } = useAuth()
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setOk('')
    if (newPassword !== confirm) {
      setError('两次新密码不一致')
      return
    }
    if (newPassword.length < 4) {
      setError('新密码至少4位')
      return
    }
    setBusy(true)
    try {
      const res = await fetch(`${API}/auth/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ oldPassword, newPassword }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setOk('密码修改成功')
      setOldPassword('')
      setNewPassword('')
      setConfirm('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-green-100 via-green-200 to-emerald-300 px-4">
      <div className="bg-white/90 backdrop-blur rounded-3xl shadow-xl p-8 w-full max-w-sm">
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="text-green-600 text-lg">&larr; 返回</button>
          <h1 className="text-2xl font-bold text-green-700">修改密码</h1>
          <div className="w-10" />
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            className="w-full px-4 py-3 rounded-xl border border-green-300 text-lg focus:outline-none focus:ring-2 focus:ring-green-400"
            placeholder="旧密码"
            value={oldPassword}
            onChange={e => setOldPassword(e.target.value)}
          />
          <input
            type="password"
            className="w-full px-4 py-3 rounded-xl border border-green-300 text-lg focus:outline-none focus:ring-2 focus:ring-green-400"
            placeholder="新密码（至少4位）"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
          />
          <input
            type="password"
            className="w-full px-4 py-3 rounded-xl border border-green-300 text-lg focus:outline-none focus:ring-2 focus:ring-green-400"
            placeholder="确认新密码"
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
          />
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          {ok && <p className="text-green-600 text-sm text-center">{ok}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 bg-green-600 text-white text-lg font-bold rounded-xl hover:bg-green-700 disabled:opacity-50"
          >
            {busy ? '修改中...' : '确认修改'}
          </button>
        </form>
      </div>
    </div>
  )
}
