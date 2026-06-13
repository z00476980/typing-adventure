import { motion } from 'framer-motion'
import { useAuth } from '../store/AuthContext'

export default function TitleScreen({ onContinue, onReset, hasProgress, onOpenPassword }) {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-gradient-to-b from-forest-100 to-forest-200 flex flex-col items-center justify-center px-4 relative">
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <span className="text-forest-700 text-sm">👤 {user?.username}</span>
        <button onClick={onOpenPassword} className="bg-white/70 hover:bg-white text-forest-700 text-sm px-2.5 py-1.5 rounded-lg shadow" title="修改密码">
          🔑
        </button>
        <button onClick={logout} className="bg-white/70 hover:bg-white text-forest-700 text-sm px-3 py-1.5 rounded-lg shadow">
          退出
        </button>
      </div>

      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="text-8xl mb-6"
      >
        🦊
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-5xl md:text-6xl text-forest-800 font-display mb-2 text-center"
      >
        Typing Adventure
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-xl text-forest-600 mb-10 text-center"
      >
        和小狐狸一起学习盲打吧！
      </motion.p>

      {hasProgress && (
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onContinue}
          className="bg-emerald-500 hover:bg-emerald-600 text-white text-xl px-10 py-3 rounded-2xl shadow-lg font-display mb-4"
        >
          继续冒险 🗺️
        </motion.button>
      )}

      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: hasProgress ? 0.7 : 0.6 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onReset}
        className="bg-forest-500 hover:bg-forest-600 text-white text-xl px-10 py-3 rounded-2xl shadow-lg font-display"
      >
        重新开始 🔄
      </motion.button>
    </div>
  )
}
