import { useState, useEffect } from 'react'
import { WORLDS } from '../data/curriculum'
import { useAuth } from '../store/AuthContext'

export default function SettingsPage({ locks, onToggle, onBack }) {
  const { user } = useAuth()
  const [timerMinutes, setTimerMinutes] = useState(15)
  const [savedMinutes, setSavedMinutes] = useState(15)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user) return
    fetch('/api/settings/timer', {
      headers: { Authorization: `Bearer ${user.token}` }
    }).then(r => r.json()).then(d => {
      setTimerMinutes(d.minutes)
      setSavedMinutes(d.minutes)
    }).catch(() => {})
  }, [user])

  const hasChanged = timerMinutes !== savedMinutes

  const handleSave = () => {
    setSaving(true)
    fetch('/api/settings/timer', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
      body: JSON.stringify({ minutes: timerMinutes }),
    }).then(() => {
      setSavedMinutes(timerMinutes)
      setSaving(false)
    }).catch(() => setSaving(false))
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-100 via-green-200 to-emerald-300 px-4 py-8">
      <div className="max-w-md mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={onBack} className="text-green-700 text-lg">&larr; 返回</button>
          <h1 className="text-2xl font-bold text-green-700">管理</h1>
        </div>

        <div className="bg-white/90 backdrop-blur rounded-2xl shadow p-4 mb-4">
          <div className="text-sm text-green-600 mb-3">⏱️ 练习计时（重新登录后生效）</div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="1"
              max="60"
              value={timerMinutes}
              onChange={e => setTimerMinutes(parseInt(e.target.value, 10))}
              className="flex-1"
            />
            <span className="text-green-800 font-bold w-20 text-right">{timerMinutes} 分钟</span>
            <button
              onClick={handleSave}
              disabled={!hasChanged || saving}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${hasChanged ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
            >
              {saving ? '保存中...' : '保存'}
            </button>
          </div>
        </div>

        <p className="text-green-600 text-sm mb-3">开关世界锁，锁定后所有用户无法进入该世界</p>
        <div className="space-y-3">
          {WORLDS.map(w => (
            <div key={w.id} className="bg-white/90 backdrop-blur rounded-2xl shadow p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{w.emoji}</span>
                <div>
                  <div className="text-lg font-display text-forest-800">{w.name}</div>
                  <div className="text-sm text-forest-600">{w.description}</div>
                </div>
              </div>
              <button
                onClick={() => onToggle(w.id, !locks[w.id])}
                className={`relative w-14 h-7 rounded-full transition-colors ${locks[w.id] ? 'bg-red-400' : 'bg-green-400'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform ${locks[w.id] ? 'translate-x-7' : ''}`} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
