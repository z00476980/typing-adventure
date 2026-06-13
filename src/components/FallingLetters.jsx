import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSound } from '../hooks/useSound'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

export default function FallingLetters({ onBack }) {
  const [speed, setSpeed] = useState(5)
  const [count, setCount] = useState(3)
  const [letters, setLetters] = useState([])
  const [score, setScore] = useState(0)
  const [missed, setMissed] = useState(0)
  const [explosions, setExplosions] = useState([])
  const [arrows, setArrows] = useState([])
  const [isRunning, setIsRunning] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const sound = useSound()
  const gameLoopRef = useRef(null)
  const spawnLoopRef = useRef(null)

  useEffect(() => {
    if (!isRunning || gameOver) {
      clearInterval(gameLoopRef.current)
      clearInterval(spawnLoopRef.current)
      return
    }

    spawnLoopRef.current = setInterval(() => {
      setLetters(prev => {
        const activeCount = prev.filter(l => l.active).length
        if (activeCount >= count) return prev
        const col = Math.floor(Math.random() * 16)
        return [...prev, {
          id: Date.now() + Math.random(),
          char: ALPHABET[Math.floor(Math.random() * ALPHABET.length)],
          x: 5 + col * 5.5 + Math.random() * 2,
          y: 0,
          vy: speed * 0.5 + Math.random() * 0.2,
          active: true
        }]
      })
    }, 700)

    gameLoopRef.current = setInterval(() => {
      setLetters(prev => {
        let missedCount = 0
        const updated = prev.map(l => {
          if (!l.active) return l
          const newY = l.y + l.vy
          if (newY >= 100) {
            missedCount++
            return { ...l, y: newY, active: false }
          }
          return { ...l, y: newY }
        })
        if (missedCount > 0) {
          setMissed(m => {
            const newTotal = m + missedCount
            if (newTotal > 2) {
              setGameOver(true)
              setIsRunning(false)
            }
            return newTotal
          })
        }
        return updated.filter(l => l.y < 120)
      })
    }, 50)

    return () => {
      clearInterval(gameLoopRef.current)
      clearInterval(spawnLoopRef.current)
    }
  }, [isRunning, gameOver, speed, count])

  useEffect(() => {
    if (missed > 2 && isRunning) {
      setGameOver(true)
      setIsRunning(false)
    }
  }, [missed, isRunning])

  const handleKey = useCallback((e) => {
    if (!isRunning || gameOver || e.repeat) return
    const key = e.key.toUpperCase()
    if (key.length !== 1 || !ALPHABET.includes(key)) return

    setLetters(prev => {
      const hit = prev.find(l => l.active && l.char === key && l.y > 0 && l.y < 95)
      if (!hit) {
        sound.playIncorrect()
        setScore(s => Math.max(0, s - 5))
        return prev
      }

      sound.playCorrect()
      setScore(s => s + 10)

      const arrowId = Date.now() + Math.random()
      setArrows(a => [...a, { id: arrowId, x: hit.x, y: hit.y }])
      setTimeout(() => {
        setArrows(a => a.filter(arr => arr.id !== arrowId))
        const expId = Date.now() + Math.random()
        setExplosions(e => [...e, { id: expId, x: hit.x, y: hit.y }])
        setTimeout(() => {
          setExplosions(e => e.filter(ex => ex.id !== expId))
        }, 400)
      }, 150)

      return prev.map(l => l.id === hit.id ? { ...l, active: false } : l)
    })
  }, [isRunning, gameOver, sound])

  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [handleKey])

  const startGame = () => {
    setLetters([])
    setScore(0)
    setMissed(0)
    setExplosions([])
    setArrows([])
    setGameOver(false)
    setIsRunning(true)
  }

  const stopGame = () => {
    setIsRunning(false)
    setGameOver(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-forest-100 to-forest-200 p-4 md:p-8 flex flex-col">
      <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <button onClick={onBack} className="text-forest-600 hover:text-forest-800 text-lg px-2 py-1 rounded-lg hover:bg-forest-200/50 transition-colors">
            ← 返回
          </button>
          <h1 className="text-2xl font-display font-bold text-forest-700">🎯 字母雨</h1>
          <div className="w-20" />
        </div>

        <div className="flex-1 relative bg-white/60 rounded-2xl overflow-hidden min-h-[400px]">
          <AnimatePresence>
            {letters.filter(l => l.active).map(letter => (
              <motion.div
                key={letter.id}
                initial={{ top: 0 }}
                animate={{ top: `${letter.y}%` }}
                transition={{ duration: 0, ease: 'linear' }}
                className="absolute text-5xl font-display font-bold text-forest-600 select-none"
                style={{ left: `${letter.x}%` }}
              >
                {letter.char}
              </motion.div>
            ))}
          </AnimatePresence>

          <AnimatePresence>
            {arrows.map(arrow => (
              <motion.div
                key={arrow.id}
                initial={{ top: '100%', left: '50%', scale: 0.3, opacity: 1 }}
                animate={{ top: `${arrow.y}%`, left: `${arrow.x}%`, scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ duration: 0.15, ease: 'easeIn' }}
                className="absolute text-3xl pointer-events-none z-10"
              >
                ➡️
              </motion.div>
            ))}
          </AnimatePresence>

          <AnimatePresence>
            {explosions.map(exp => (
              <motion.div
                key={exp.id}
                initial={{ scale: 0, opacity: 1 }}
                animate={{ scale: 2.5, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="absolute pointer-events-none z-20"
                style={{
                  left: `${exp.x}%`, top: `${exp.y}%`,
                  width: 60, height: 60, marginLeft: -30, marginTop: -30,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(251,191,36,0.9) 0%, rgba(249,115,22,0.6) 40%, transparent 70%)',
                  boxShadow: '0 0 20px 10px rgba(251,191,36,0.4)'
                }}
              />
            ))}
          </AnimatePresence>

          {!isRunning && !gameOver && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
              <button onClick={startGame} className="px-8 py-4 bg-forest-500 text-white rounded-2xl text-2xl font-display font-bold hover:bg-forest-600 transition-colors shadow-lg">
                ▶️ 开始游戏
              </button>
            </div>
          )}

          {gameOver && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <div className="bg-white rounded-2xl p-8 text-center shadow-xl">
                <div className="text-5xl mb-4">😢</div>
                <h2 className="text-3xl font-display font-bold text-red-500 mb-2">挑战失败</h2>
                <p className="text-forest-700 mb-4">漏掉了 {missed} 个字母</p>
                <p className="text-forest-700 mb-6">最终得分: <span className="font-bold text-forest-800">{score}</span></p>
                <button onClick={startGame} className="px-6 py-3 bg-forest-500 text-white rounded-xl text-xl font-display font-bold hover:bg-forest-600 transition-colors">
                  🔄 重新挑战
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 bg-white/80 rounded-2xl p-4 space-y-4">
          <div className="flex items-center justify-between text-lg font-display">
            <div className="text-forest-700">得分: <span className="font-bold text-forest-800">{score}</span></div>
            <div className="text-forest-700">漏掉: <span className="font-bold text-red-500">{missed}</span></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-forest-700">下落速度: {speed}</label>
              <input type="range" min="1" max="10" value={speed} onChange={e => setSpeed(Number(e.target.value))} className="w-full accent-forest-500" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-forest-700">同时数量: {count}</label>
              <input type="range" min="1" max="8" value={count} onChange={e => setCount(Number(e.target.value))} className="w-full accent-forest-500" />
            </div>
          </div>
          {isRunning && (
            <button onClick={stopGame} className="w-full py-3 bg-red-500 text-white rounded-xl text-lg font-display font-bold hover:bg-red-600 transition-colors">
              ⏹️ 停止游戏
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
