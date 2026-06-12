import { motion } from 'framer-motion'

const ITEMS = [
  { id: 'hat', emoji: '🎩', name: '小礼帽', cost: 200 },
  { id: 'scarf', emoji: '🧣', name: '红围巾', cost: 300 },
  { id: 'boots', emoji: '🥾', name: '小靴子', cost: 500 },
  { id: 'glasses', emoji: '🕶️', name: '太阳镜', cost: 800 },
  { id: 'crown', emoji: '👑', name: '金皇冠', cost: 1200 },
  { id: 'wings', emoji: '🦋', name: '蝴蝶翅膀', cost: 2000 },
]

export default function Shop({ progress, onBuy, onBack }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-forest-100 to-forest-200 p-6">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="text-forest-600 text-lg">← 返回</button>
          <h1 className="text-3xl font-display text-forest-800">商店</h1>
          <span className="text-lg">🪙 {progress.totalCoins}</span>
        </div>

        <div className="space-y-3">
          {ITEMS.map(item => {
            const owned = progress.equippedItems.includes(item.id)
            const affordable = progress.totalCoins >= item.cost

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm"
              >
                <span className="text-4xl">{item.emoji}</span>
                <div className="flex-1">
                  <h3 className="text-xl text-forest-800">{item.name}</h3>
                  <p className="text-forest-500">{owned ? '已拥有 ✅' : `🪙 ${item.cost}`}</p>
                </div>
                <button
                  onClick={() => onBuy(item.id)}
                  disabled={owned || !affordable}
                  className={`
                    px-4 py-2 rounded-xl font-display text-sm
                    ${owned ? 'bg-forest-100 text-forest-400 cursor-default' :
                      affordable ? 'bg-forest-500 text-white hover:bg-forest-600' :
                      'bg-gray-200 text-gray-400 cursor-not-allowed'}
                  `}
                >
                  {owned ? '已购买' : affordable ? '购买' : '金币不够'}
                </button>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
