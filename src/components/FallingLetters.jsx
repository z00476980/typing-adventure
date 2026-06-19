import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSound } from '../hooks/useSound'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const MISSED_THRESHOLD = 100
const GAME_OVER_MISSED = 3
const SPEED_MULTIPLIER = 0.49

const randomLetter = () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]

const randomX = () => {
  const col = Math.floor(Math.random() * 16)
  return 5 + col * 5.5 + Math.random() * 2
}

const randomVy = speed => (speed * 0.5 + Math.random() * 0.2) * SPEED_MULTIPLIER

const spawnLetter = speed => ({
  id: Date.now() + Math.random(),
  char: randomLetter(),
  x: randomX(),
  y: 0,
  vy: randomVy(speed),
  active: true
})

const STAR_COLORS = ['255,255,255', '200,220,255', '255,230,200', '255,200,200']

const generateStars = () => {
  const arr = []
  for (let i = 0; i < 120; i++) {
    arr.push({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 1.5 + Math.random() * 3,
      opacity: 0.3 + Math.random() * 0.7,
      delay: Math.random() * 5,
      duration: 1.5 + Math.random() * 3,
      color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)]
    })
  }
  return arr
}

export default function FallingLetters({ onBack }) {
  const [speed, setSpeed] = useState(5)
  const [count, setCount] = useState(3)
  const [letters, setLetters] = useState([])
  const [score, setScore] = useState(0)
  const [missed, setMissed] = useState(0)
  const [explosions, setExplosions] = useState([])
  const [projectiles, setProjectiles] = useState([])
  const [isRunning, setIsRunning] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [gameOverFocusIndex, setGameOverFocusIndex] = useState(0)
  const sound = useSound()
  const retryBtnRef = useRef(null)
  const backBtnRef = useRef(null)

  const stars = useMemo(() => generateStars(), [])

  const refs = useRef({
    letters: [],
    missed: 0,
    isRunning: false,
    gameOver: false,
    count: count,
    speed: speed,
    projectiles: []
  })

  refs.current.count = count
  refs.current.speed = speed
  refs.current.isRunning = isRunning
  refs.current.gameOver = gameOver

  useEffect(() => {
    if (!isRunning) return

    const SPAWN_INTERVAL = 800
    let spawnTimer = 0
    let hasSpawnedInitial = false

    const tick = () => {
      const r = refs.current
      if (r.gameOver) return

      spawnTimer += 50

      if (!hasSpawnedInitial) {
        hasSpawnedInitial = true
        const activeCount = r.letters.filter(l => l.active).length
        if (activeCount < r.count) {
          r.letters.push(spawnLetter(r.speed))
        }
      } else if (spawnTimer >= SPAWN_INTERVAL) {
        spawnTimer = 0
        const activeCount = r.letters.filter(l => l.active).length
        if (activeCount < r.count) {
          r.letters.push(spawnLetter(r.speed))
        }
      }

      const updated = []
      let newlyMissed = 0
      for (const l of r.letters) {
        if (!l.active) {
          updated.push(l)
          continue
        }
        const newY = l.y + l.vy
        if (newY >= MISSED_THRESHOLD) {
          newlyMissed++
          updated.push({ ...l, y: newY, active: false })
        } else {
          updated.push({ ...l, y: newY })
        }
      }

      r.missed += newlyMissed
      r.letters = updated.filter(l => l.y < 120)

      const now = performance.now()
      const aliveProjectiles = []
      for (const p of r.projectiles) {
        const t = (now - p.startTime) / p.duration
        if (t >= 1) {
          const letter = r.letters.find(l => l.id === p.letterId)
          if (letter) {
            letter.active = false
          }
          const expId = Date.now() + Math.random()
          setExplosions(e => [...e, { id: expId, x: p.targetX, y: p.targetY }])
          setTimeout(() => {
            setExplosions(e => e.filter(ex => ex.id !== expId))
          }, 400)
          continue
        }
        aliveProjectiles.push({
          ...p,
          x: p.startX + (p.targetX - p.startX) * t,
          y: p.startY + (p.targetY - p.startY) * t - p.arcHeight * 4 * t * (1 - t)
        })
      }
      r.projectiles = aliveProjectiles

      if (r.missed >= GAME_OVER_MISSED) {
        r.gameOver = true
        setProjectiles([])
        setMissed(r.missed)
        setLetters(r.letters)
        setGameOver(true)
        setIsRunning(false)
        return
      }

      setProjectiles(aliveProjectiles)
      setMissed(r.missed)
      setLetters(r.letters)
    }

    tick()
    const interval = setInterval(tick, 50)
    return () => clearInterval(interval)
  }, [isRunning])

  const handleKey = useCallback((e) => {
    const r = refs.current
    if (!r.isRunning || r.gameOver || e.repeat) return
    const key = e.key.toUpperCase()
    if (key.length !== 1 || !ALPHABET.includes(key)) return

    const hit = r.letters.find(l => l.active && l.char === key && l.y > 0 && l.y < 95)
    if (!hit) {
      sound.playIncorrect()
      setScore(s => Math.max(0, s - 5))
      return
    }

    sound.playCorrect()
    setScore(s => s + 10)

    const startX = 20 + Math.random() * 60
    const projectile = {
      id: Date.now() + Math.random(),
      startX,
      startY: 105,
      targetX: hit.x,
      targetY: hit.y,
      startTime: performance.now(),
      duration: 300 + Math.random() * 200,
      arcHeight: 50 + Math.random() * 70,
      letterId: hit.id,
      x: startX,
      y: 105
    }
    r.projectiles.push(projectile)
    setProjectiles([...r.projectiles])
  }, [sound])

  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [handleKey])

  useEffect(() => {
    if (!gameOver) return
    setGameOverFocusIndex(0)
    setTimeout(() => retryBtnRef.current?.focus(), 50)
  }, [gameOver])

  const handleGameOverKey = useCallback((e) => {
    if (!gameOver) return
    if (e.key === 'Enter') {
      if (gameOverFocusIndex === 0) {
        retryBtnRef.current?.click()
      } else {
        backBtnRef.current?.click()
      }
      return
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setGameOverFocusIndex(prev => {
        const buttons = onBack ? 2 : 1
        const next = e.key === 'ArrowDown' ? (prev + 1) % buttons : (prev - 1 + buttons) % buttons
        return next
      })
    }
  }, [gameOver, gameOverFocusIndex, onBack])

  useEffect(() => {
    if (!gameOver) return
    window.addEventListener('keydown', handleGameOverKey)
    return () => window.removeEventListener('keydown', handleGameOverKey)
  }, [gameOver, handleGameOverKey])

  useEffect(() => {
    if (gameOverFocusIndex === 0) retryBtnRef.current?.focus()
    else if (gameOverFocusIndex === 1) backBtnRef.current?.focus()
  }, [gameOverFocusIndex])

  const startGame = () => {
    refs.current = {
      ...refs.current,
      letters: [],
      missed: 0,
      gameOver: false,
      projectiles: []
    }
    setLetters([])
    setScore(0)
    setMissed(0)
    setExplosions([])
    setProjectiles([])
    setGameOver(false)
    setIsRunning(true)
  }

  const stopGame = () => {
    setIsRunning(false)
    setGameOver(false)
  }

  return (
    <div className="fixed inset-0 overflow-hidden select-none bg-black">
      {stars.map((s, i) => (
        <div key={i}
          className="absolute rounded-full"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size + 'px',
            height: s.size + 'px',
            backgroundColor: `rgb(${s.color})`,
            boxShadow: `0 0 ${s.size * 2}px rgba(${s.color},0.6)`,
            opacity: s.opacity,
            animation: `twinkle ${s.duration}s ease-in-out ${s.delay}s infinite alternate`
          }}
        />
      ))}

      <style>{`
        @keyframes twinkle {
          0% { opacity: 0.15; transform: scale(0.5); box-shadow: 0 0 2px rgba(255,255,255,0.2); }
          50% { opacity: 0.8; transform: scale(1.1); }
          100% { opacity: 1; transform: scale(1.3); box-shadow: 0 0 12px rgba(255,255,255,0.9); }
        }
      `}</style>

      {!isRunning && !gameOver && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/60">
          <h2 className="text-3xl font-bold text-white mb-6">坠落字母</h2>
          <div className="bg-white/10 backdrop-blur rounded-xl p-6 mb-6 space-y-4 w-72">
            <div>
              <label className="text-white text-sm">速度: {speed}</label>
              <input type="range" min="1" max="10" value={speed}
                onChange={e => setSpeed(Number(e.target.value))}
                className="w-full" />
            </div>
            <div>
              <label className="text-white text-sm">数量: {count}</label>
              <input type="range" min="1" max="8" value={count}
                onChange={e => setCount(Number(e.target.value))}
                className="w-full" />
            </div>
          </div>
          <button onClick={startGame}
            className="px-8 py-3 bg-green-500 hover:bg-green-400 text-white text-xl rounded-xl font-bold shadow-lg transition-colors"
          >开始游戏</button>
          {onBack && <button onClick={onBack}
            className="mt-3 text-white/70 hover:text-white text-sm"
          >返回</button>}
        </div>
      )}

      {gameOver && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/70">
          <div className="text-6xl mb-4">😢</div>
          <h2 className="text-3xl font-bold text-white mb-2">游戏结束</h2>
          <p className="text-white/80 mb-1">漏掉: {refs.current.missed}</p>
          <p className="text-white/80 mb-6">得分: {score}</p>
          <button ref={retryBtnRef} onClick={startGame}
            className="px-8 py-3 bg-green-500 focus:bg-green-300 hover:bg-green-400 text-white text-xl rounded-xl font-bold shadow-lg transition-colors outline-none focus:ring-4 focus:ring-yellow-300"
          >再来一次</button>
          {onBack && <button ref={backBtnRef} onClick={onBack}
            className="mt-3 text-white/70 hover:text-white text-base focus:text-white focus:ring-2 focus:ring-yellow-300 outline-none rounded-lg px-4 py-2 transition-colors"
          >返回</button>}
        </div>
      )}

      {isRunning && (
        <>
          <div className="absolute top-2 left-0 right-0 z-30 flex justify-between px-4 text-white text-sm">
            <span>得分: {score}</span>
            <span>漏掉: {refs.current.missed}/3</span>
          </div>
          <button onClick={stopGame}
            className="absolute top-2 right-2 z-30 px-3 py-1 bg-red-500/60 hover:bg-red-500 text-white text-xs rounded"
          >暂停</button>

          {letters.map(l => (
            l.active && (
              <div key={l.id}
                className="absolute text-5xl font-bold text-white drop-shadow-lg"
                style={{ left: `${l.x}%`, top: `${l.y}%` }}
              >{l.char}</div>
            )
          ))}

          <AnimatePresence>
            {projectiles.map(p => (
              <motion.div key={p.id}
                className="absolute z-20"
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
              >
                <div className="w-6 h-6 rounded-full bg-yellow-300 shadow-[0_0_16px_rgba(255,255,0,0.9)]" />
              </motion.div>
            ))}
          </AnimatePresence>

          <AnimatePresence>
            {explosions.map(e => (
              <motion.div key={e.id}
                className="absolute z-20"
                style={{ left: `${e.x}%`, top: `${e.y}%` }}
                initial={{ opacity: 1, scale: 0.3 }}
                animate={{ opacity: 0, scale: 6 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="text-5xl text-orange-400">✦</div>
                <div className="text-4xl text-yellow-300 -mt-2">✧</div>
              </motion.div>
            ))}
          </AnimatePresence>
        </>
      )}
    </div>
  )
}
