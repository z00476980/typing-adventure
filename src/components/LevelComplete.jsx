import { useEffect } from 'react'
import { motion } from 'framer-motion'

export default function LevelComplete({ result, accuracy, wpm, stars, coinsEarned, level, onNext, onRetry, onMap }) {
  useEffect(() => {
    if (!onNext) return
    const handler = (e) => {
      if (e.code === 'Space' && accuracy >= 100) {
        e.preventDefault()
        onNext()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onNext, accuracy])

  return (
    <div className="min-h-screen bg-gradient-to-b from-forest-100 to-forest-200 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl shadow-xl p-8 max-w-sm w-full text-center space-y-4"
      >
        <motion.div
          initial={{ rotate: -20, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
          className="text-6xl"
        >
          🦊
        </motion.div>

        <h2 className="text-3xl font-display text-forest-800">闯关完成！</h2>

        <div className="flex justify-center gap-1 text-4xl">
          {[1,2,3].map(n => (
            <motion.span
              key={n}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 + n * 0.2 }}
            >
              {n <= stars ? '⭐' : '☆'}
            </motion.span>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 text-lg">
          <div className="bg-forest-50 rounded-xl p-3">
            <div className="text-forest-600 text-sm">准确率</div>
            <div className="text-forest-800 font-bold">{accuracy}%</div>
          </div>
          <div className="bg-forest-50 rounded-xl p-3">
            <div className="text-forest-600 text-sm">速度</div>
            <div className="text-forest-800 font-bold">{wpm} WPM</div>
          </div>
          <div className="bg-forest-50 rounded-xl p-3">
            <div className="text-forest-600 text-sm">最高连击</div>
            <div className="text-forest-800 font-bold">🔥 {result.maxCombo}</div>
          </div>
          <div className="bg-forest-50 rounded-xl p-3">
            <div className="text-forest-600 text-sm">获得金币</div>
            <div className="text-forest-800 font-bold">🪙 +{coinsEarned}</div>
          </div>
        </div>

        <div className="flex gap-3 justify-center mt-4">
          {onRetry && (
            <motion.button whileTap={{ scale: 0.95 }} onClick={onRetry} className="bg-forest-100 text-forest-700 px-6 py-3 rounded-xl font-display text-lg">
              重试 🔄
            </motion.button>
          )}
          {onNext && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={onNext}
              disabled={accuracy < 100}
              className={`px-8 py-3 rounded-xl font-display text-lg shadow-md transition-colors ${
                accuracy < 100
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-forest-500 text-white hover:bg-forest-600'
              }`}
            >
              下一关 →
            </motion.button>
          )}
        </div>

        <button onClick={onMap} className="text-forest-500 underline text-sm">返回地图</button>
      </motion.div>
    </div>
  )
}
