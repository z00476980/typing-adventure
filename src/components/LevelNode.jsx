import { motion } from 'framer-motion'

export default function LevelNode({ level, isLocked, isCompleted, stars, onSelect }) {
  return (
    <motion.button
      whileHover={isLocked ? {} : { scale: 1.1 }}
      whileTap={isLocked ? {} : { scale: 0.95 }}
      onClick={() => !isLocked && onSelect(level)}
      className={`
        relative flex flex-col items-center justify-center rounded-xl p-3 min-w-[72px]
        ${isLocked ? 'bg-gray-200 opacity-60 cursor-not-allowed' :
          isCompleted ? 'bg-forest-200 border-2 border-forest-400' :
          'bg-forest-500 text-white shadow-lg cursor-pointer'}
      `}
    >
      {isLocked ? (
        <span className="text-2xl">🔒</span>
      ) : (
        <>
          <span className="text-lg font-bold">{level.level}</span>
          {isCompleted && (
            <span className="text-sm">
              {'⭐'.repeat(stars)}
            </span>
          )}
        </>
      )}
    </motion.button>
  )
}
