import { motion } from 'framer-motion'

export default function TitleScreen({ onStart }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-forest-100 to-forest-200 flex flex-col items-center justify-center px-4">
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

      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onStart}
        className="bg-forest-500 hover:bg-forest-600 text-white text-2xl px-12 py-4 rounded-2xl shadow-lg font-display"
      >
        开始冒险 🚀
      </motion.button>
    </div>
  )
}
