import { useState, useEffect } from 'react'
import { useAuth } from '../store/AuthContext'
import { WORLDS } from '../data/curriculum'

const API = '/api'

export default function SettingsPage({ locks, onToggle, onBack }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-100 via-green-200 to-emerald-300 px-4 py-8">
      <div className="max-w-md mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={onBack} className="text-green-700 text-lg">&larr; 返回</button>
          <h1 className="text-2xl font-bold text-green-700">世界管理</h1>
        </div>
        <p className="text-green-600 text-sm mb-4">开关世界锁，锁定后所有用户无法进入该世界</p>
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
