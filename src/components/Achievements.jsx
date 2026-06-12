import { motion } from 'framer-motion'

const ALL_ACHIEVEMENTS = [
  { id: 'first_complete', name: '初次闯关', desc: '完成第一关', icon: '🎮' },
  { id: 'first_3star', name: '三星起步', desc: '首次三星通关', icon: '⭐' },
  { id: 'combo30', name: '连击王', desc: '达到30连击', icon: '🔥' },
  { id: 'wpm20', name: '速度之星', desc: '达到20 WPM', icon: '⚡' },
  { id: 'perfect_world', name: '世界征服者', desc: '一个世界全三星', icon: '👑' },
  { id: 'all_3star', name: '完美毕业', desc: '40关全部三星', icon: '🏆' },
  { id: 'shopaholic', name: '购物达人', desc: '购买5件商品', icon: '🛍️' },
  { id: 'persistent', name: '坚持不懈', desc: '完成所有40关', icon: '💪' },
]

export default function Achievements({ unlocked, onBack }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-forest-100 to-forest-200 p-6">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={onBack} className="text-forest-600 text-lg">← 返回</button>
          <h1 className="text-3xl font-display text-forest-800">成就</h1>
          <span className="text-forest-500">{unlocked.length}/{ALL_ACHIEVEMENTS.length}</span>
        </div>

        <div className="space-y-3">
          {ALL_ACHIEVEMENTS.map(a => {
            const isUnlocked = unlocked.includes(a.id)
            return (
              <motion.div
                key={a.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`rounded-2xl p-4 flex items-center gap-4 ${isUnlocked ? 'bg-white shadow-sm' : 'bg-gray-100 opacity-50'}`}
              >
                <span className={`text-4xl ${isUnlocked ? '' : 'grayscale'}`}>{a.icon}</span>
                <div>
                  <h3 className={`text-xl ${isUnlocked ? 'text-forest-800' : 'text-gray-400'}`}>{a.name}</h3>
                  <p className={`text-sm ${isUnlocked ? 'text-forest-500' : 'text-gray-400'}`}>{a.desc}</p>
                </div>
                {isUnlocked && <span className="ml-auto text-2xl">✅</span>}
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
