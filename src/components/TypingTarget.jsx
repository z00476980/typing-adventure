import { motion, AnimatePresence } from 'framer-motion'

export default function TypingTarget({ target, charIndex, targetIndex, total, feedback }) {
  const color = feedback === 'incorrect' ? 'text-red-500' :
                feedback === 'correct' ? 'text-green-500' :
                'text-forest-800'

  return (
    <div className="text-center">
      <AnimatePresence mode="wait">
        <motion.div
          key={targetIndex + '-' + charIndex}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
          className={`text-7xl md:text-8xl font-display tracking-wider ${color} select-none`}
        >
          {target.length === 1 ? (
            <span>{target}</span>
          ) : (
            <span className="inline-flex gap-1 flex-wrap justify-center">
              {target.split('').map((ch, i) => (
                <span key={i} className={i === charIndex ? 'bg-forest-200 rounded-lg px-1' : 'opacity-40'}>
                  {ch}
                </span>
              ))}
            </span>
          )}
        </motion.div>
      </AnimatePresence>
      <p className="text-forest-500 text-sm mt-2">{targetIndex + 1} / {total}</p>
    </div>
  )
}
