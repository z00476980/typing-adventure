import { useState, useCallback, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { LEVELS } from '../data/curriculum'
import { createGameState, processKeystroke, calcAccuracy, calcWpm, getCurrentChar } from '../hooks/useGameEngine'
import { useSound } from '../hooks/useSound'
import CharacterBubble from './CharacterBubble'
import TypingTarget from './TypingTarget'
import ProgressBar from './ProgressBar'
import VirtualKeyboard from './VirtualKeyboard'
import FeedbackBar from './FeedbackBar'

export default function GameScreen({ levelId, onComplete, onBack }) {
  const level = LEVELS.find(l => l.id === levelId)
  const [state, setState] = useState(() => createGameState(level))
  const [feedback, setFeedback] = useState('start')
  const [wpm, setWpm] = useState(0)
  const sound = useSound()
  const intervalRef = useRef(null)

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setWpm(calcWpm(state.correct, state.startTime, Date.now()))
    }, 2000)
    return () => clearInterval(intervalRef.current)
  }, [state.correct, state.startTime])

  const handleKey = useCallback((e) => {
    if (e.repeat || state.isComplete) return
    if (e.key.length !== 1) return
    e.preventDefault()

    const result = processKeystroke(state, e.key, level)
    setState(result.state)
    setFeedback(result.feedback)

    if (result.feedback === 'correct') sound.playCorrect()
    else sound.playIncorrect()

    if (result.state.isComplete) {
      sound.playComplete()
      clearInterval(intervalRef.current)
      const accuracy = calcAccuracy(result.state.correct, result.state.incorrect)
      const finalWpm = calcWpm(result.state.correct, result.state.startTime, result.state.endTime)
      setTimeout(() => onComplete(result.state, accuracy, finalWpm), 1500)
    }
  }, [state, level, onComplete, sound])

  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [handleKey])

  if (!level) return <div className="min-h-screen flex items-center justify-center text-2xl text-forest-800">关卡不存在</div>

  const currentTarget = level.targets[state.currentTargetIndex] || ''
  const displayChar = getCurrentChar(state, level) ?? ''

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gradient-to-b from-forest-100 to-forest-200 p-4 md:p-8 flex flex-col items-center justify-between gap-4"
    >
      <div className="w-full max-w-2xl space-y-4">
        <div className="flex items-start">
          <button onClick={onBack} className="text-forest-600 hover:text-forest-800 text-lg px-2 py-1 rounded-lg hover:bg-forest-200/50 transition-colors">
            ← 返回
          </button>
        </div>
        <CharacterBubble feedback={feedback} combo={state.combo} level={level} />
      </div>

      <div className="w-full max-w-2xl space-y-4">
        <TypingTarget
          target={currentTarget}
          charIndex={state.charIndex}
          targetIndex={state.currentTargetIndex}
          total={level.targets.length}
          feedback={feedback}
        />
        <ProgressBar current={state.currentTargetIndex} total={level.targets.length} />
      </div>

      <div className="w-full max-w-2xl space-y-4">
        <VirtualKeyboard targetLetter={displayChar} feedback={feedback} />
        <FeedbackBar
          score={state.score}
          combo={state.combo}
          correct={state.correct}
          incorrect={state.incorrect}
          wpm={wpm}
        />
      </div>
    </motion.div>
  )
}
