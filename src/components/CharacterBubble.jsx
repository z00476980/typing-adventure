import { motion } from 'framer-motion'

const MESSAGES = {
  start: ['试试打出这个字母吧！', '用正确的手指哦～', '加油，你可以的！'],
  correct: ['太棒了！👍', '很好！继续～', '厉害！👏', '就是这样！'],
  incorrect: ['再试试～', '没关系，再来！', '注意手指位置哦'],
  combo: ['连击高手！🔥', '太厉害了！🔥🔥', '无人能挡！🔥🔥🔥'],
  complete: ['你太棒了！🎉', '完美通关！⭐', '真厉害！'],
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }

export default function CharacterBubble({ feedback, combo, level }) {
  let message = pick(MESSAGES.start)
  if (feedback === 'correct') message = combo >= 5 ? pick(MESSAGES.combo) : pick(MESSAGES.correct)
  else if (feedback === 'incorrect') message = pick(MESSAGES.incorrect)
  else if (feedback === 'complete') message = pick(MESSAGES.complete)

  return (
    <div className="flex items-center gap-4 bg-white/80 rounded-2xl px-5 py-3 shadow-sm">
      <motion.div
        key={feedback + combo}
        initial={{ scale: 1.2 }}
        animate={{ scale: 1 }}
        className="text-5xl"
      >
        🦊
      </motion.div>
      <div>
        <p className="text-forest-700 text-lg">{message}</p>
        {level.fingerHint && (
          <p className="text-forest-500 text-sm">💡 {level.fingerHint}</p>
        )}
      </div>
    </div>
  )
}
