import { motion } from 'framer-motion'
import { WORLDS, LEVELS } from '../data/curriculum'
import LevelNode from './LevelNode'
import { useAuth } from '../store/AuthContext'

export default function WorldMap({ progress, onSelectLevel, worldLocks = {} }) {
  const { user, logout } = useAuth()
  const worlds = [1, 2, 3, 4]

  return (
    <div className="min-h-screen bg-gradient-to-b from-forest-100 to-forest-200 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <span className="text-3xl">🦊</span>
          <div>
            <h1 className="text-3xl font-display text-forest-800">冒险地图</h1>
            <p className="text-forest-600">金币: 🪙 {progress.totalCoins}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-forest-600 text-sm">👤 {user?.username}</span>
            <button onClick={logout} className="bg-white/70 hover:bg-white text-forest-700 text-sm px-3 py-1.5 rounded-lg shadow">
              退出
            </button>
          </div>
        </div>

        {worlds.map(worldId => {
          const world = WORLDS.find(w => w.id === worldId)
          const worldLevels = LEVELS.filter(l => l.world === worldId)
          const isLocked = worldLocks[worldId]
          const unlocked = !isLocked && worldId <= progress.currentWorld

          return (
            <motion.div
              key={worldId}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: worldId * 0.1 }}
              className={`mb-6 p-4 rounded-2xl ${unlocked ? 'bg-white shadow-md' : 'bg-gray-100 opacity-50'}`}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">{world.emoji}</span>
                <div>
                  <h2 className="text-xl font-display text-forest-800">{world.name}</h2>
                  <p className="text-sm text-forest-600">{world.description}</p>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                {worldLevels.map(level => {
                  const result = progress.levelsCompleted[level.id]
                  const isCurrent = worldId === progress.currentWorld && level.level === progress.currentLevel
                  const prevCompleted = level.level === 1 || progress.levelsCompleted[`${worldId}-${level.level - 1}`]?.bestAccuracy === 100
                  return (
                    <LevelNode
                      key={level.id}
                      level={level}
                      isLocked={!unlocked || (!prevCompleted && !isCurrent)}
                      isCompleted={!!result}
                      stars={result?.stars || 0}
                      onSelect={onSelectLevel}
                    />
                  )
                })}
              </div>
            </motion.div>
          )
        })}

        <div className="flex items-center justify-center gap-2 mt-4 text-forest-600 text-sm">
          <span>🔒 继续闯关解锁新世界</span>
        </div>
      </div>
    </div>
  )
}
