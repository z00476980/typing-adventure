import { useState, useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './store/AuthContext'
import { GameProvider, useGame } from './store/GameContext'
import { CountdownProvider, useCountdown } from './store/CountdownContext'
import { LEVELS } from './data/curriculum'
import { getNextLevel } from './store/progressStore'
import { calculateStars, calcAccuracy, calcWpm } from './hooks/useGameEngine'
import TitleScreen from './components/TitleScreen'
import WorldMap from './components/WorldMap'
import GameScreen from './components/GameScreen'
import LevelComplete from './components/LevelComplete'
import Shop from './components/Shop'
import Achievements from './components/Achievements'
import FallingLetters from './components/FallingLetters'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ChangePasswordPage from './pages/ChangePasswordPage'
import SettingsPage from './pages/SettingsPage'
import LockScreen from './components/LockScreen'

function ClockOverlay() {
  const { formatted, isRunning } = useCountdown()
  if (!isRunning) return null
  const mins = parseInt(formatted.split(':')[0], 10)
  const isUrgent = mins <= 2
  return (
    <div className="fixed right-8 top-0 bottom-0 z-50 flex items-center justify-center select-none pointer-events-none">
      <div className="flex flex-col items-center gap-1">
        <div className={`font-mono text-5xl tracking-wider ${isUrgent ? 'text-red-500' : 'text-forest-700/30'}`}>
          ⏱️
        </div>
        <div className={`font-mono text-4xl font-bold tracking-wider text-center ${isUrgent ? 'text-red-500 animate-pulse' : 'text-forest-800/50'}`}>
          {formatted}
        </div>
      </div>
    </div>
  )
}

const STATIC_PATHS = {
  title: '/',
  map: '/map',
  complete: '/complete',
  shop: '/shop',
  achievements: '/achievements',
  fallingLetters: '/falling-letters',
  changePassword: '/change-password',
  settings: '/settings',
}
const PATH_TO_STATIC = Object.fromEntries(
  Object.entries(STATIC_PATHS).map(([k, v]) => [v, k])
)

function getPath(screen, levelId) {
  if (screen === 'game') return `/game/${levelId}`
  return STATIC_PATHS[screen] || '/'
}

function parsePath(pathname) {
  const game = pathname.match(/^\/game(?:\/(\d+-\d+))?$/)
  if (game) return { screen: 'game', levelId: game[1] }
  return { screen: PATH_TO_STATIC[pathname] || 'title', levelId: null }
}

const SHOP_ITEMS = [
  { id: 'hat', cost: 200 },
  { id: 'scarf', cost: 300 },
  { id: 'boots', cost: 500 },
  { id: 'glasses', cost: 800 },
  { id: 'crown', cost: 1200 },
  { id: 'wings', cost: 2000 },
]

function AppContent() {
  const { state, dispatch } = useGame()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { screen, progress, progressLoaded } = state
  const levelId = `${progress.currentWorld}-${progress.currentLevel}`
  const hasProgress = progressLoaded && Object.keys(progress.levelsCompleted).length > 0
  const screenRef = useRef(screen)
  screenRef.current = screen
  const progressRef = useRef(progress)
  progressRef.current = progress
  const [worldLocks, setWorldLocks] = useState({})
  const { isExpired } = useCountdown()

  useEffect(() => {
    if (!user) return
    fetch('/api/settings/world-locks', {
      headers: { Authorization: `Bearer ${user.token}` }
    }).then(r => r.json()).then(setWorldLocks).catch(() => {})
  }, [user])

  const handleToggleLock = (worldId, locked) => {
    if (!user) return
    setWorldLocks(prev => ({ ...prev, [worldId]: locked }))
    fetch('/api/settings/world-locks', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
      body: JSON.stringify({ worldId, locked }),
    }).catch(() => {})
  }

  // Screen → URL (after progress loaded, on every screen change)
  useEffect(() => {
    if (!progressLoaded) return
    const path = getPath(screen, levelId)
    if (path && window.location.pathname !== path) {
      navigate(path)
    }
  }, [screen, levelId])

  // Initial load: sync URL to screen after progress loads
  useEffect(() => {
    if (!progressLoaded) return
    const { screen: s, levelId: lid } = parsePath(window.location.pathname)
    if (lid && s === 'game') {
      const [w, l] = lid.split('-').map(Number)
      dispatch({ type: 'UPDATE_PROGRESS', payload: { ...progress, currentWorld: w, currentLevel: l } })
    }
    if (s !== screen) {
      dispatch({ type: 'SET_SCREEN', payload: s })
    }
  }, [progressLoaded])

  // Browser back/forward → screen
  useEffect(() => {
    const handler = () => {
      const { screen: s, levelId: lid } = parsePath(window.location.pathname)
      if (lid && s === 'game') {
        const [w, l] = lid.split('-').map(Number)
        dispatch({ type: 'UPDATE_PROGRESS', payload: { ...progressRef.current, currentWorld: w, currentLevel: l } })
      }
      dispatch({ type: 'SET_SCREEN', payload: s })
    }
    window.addEventListener('popstate', handler)
    return () => window.removeEventListener('popstate', handler)
  }, [])

  const handleContinue = () => dispatch({ type: 'SET_SCREEN', payload: 'map' })

  const handleReset = () => {
    dispatch({ type: 'RESET_ALL' })
    dispatch({ type: 'SET_SCREEN', payload: 'map' })
  }

  const handleSelectLevel = (level) => {
    if (worldLocks[level.world]) return
    dispatch({ type: 'UPDATE_PROGRESS', payload: { ...progress, currentWorld: level.world, currentLevel: level.level } })
    dispatch({ type: 'SET_SCREEN', payload: 'game' })
  }

  const handleLevelComplete = (gameResult, accuracy, wpm) => {
    const level = LEVELS.find(l => l.id === levelId)
    const stars = calculateStars(gameResult.correct, gameResult.incorrect, accuracy, level.starThresholds)
    const coinsEarned = gameResult.score

    const levelsCompleted = {
      ...progress.levelsCompleted,
      [levelId]: { stars, bestSpeed: wpm, bestAccuracy: accuracy, coinsEarned }
    }

    const next = getNextLevel(progress.currentWorld, progress.currentLevel, levelsCompleted)

    let newProgress = {
      ...progress,
      levelsCompleted,
      totalCoins: progress.totalCoins + coinsEarned,
    }

    if (next) {
      const isNextNew = !progress.levelsCompleted[`${next.world}-${next.level}`]
      if (isNextNew) {
        newProgress.currentWorld = next.world
        newProgress.currentLevel = next.level
      }
    }

    // Achievement checks
    const newAchievements = [...progress.unlockedAchievements]

    if (Object.keys(levelsCompleted).length >= 1 && !newAchievements.includes('first_complete')) {
      newAchievements.push('first_complete')
    }
    if (Object.values(levelsCompleted).some(r => r.stars === 3) && !newAchievements.includes('first_3star')) {
      newAchievements.push('first_3star')
    }
    if (gameResult.maxCombo >= 30 && !newAchievements.includes('combo30')) {
      newAchievements.push('combo30')
    }
    if (!newAchievements.includes('wpm20') && Object.values(levelsCompleted).some(r => r.bestSpeed >= 20)) {
      newAchievements.push('wpm20')
    }
    for (const worldId of [1, 2, 3, 4]) {
      const worldLevels = LEVELS.filter(l => l.world === worldId)
      if (worldLevels.every(l => levelsCompleted[l.id]?.stars === 3) && !newAchievements.includes('perfect_world')) {
        newAchievements.push('perfect_world')
        break
      }
    }
    if (Object.keys(levelsCompleted).length === 40 && !newAchievements.includes('persistent')) {
      newAchievements.push('persistent')
    }
    if (Object.keys(levelsCompleted).length === 40 && Object.values(levelsCompleted).every(r => r.stars === 3) && !newAchievements.includes('all_3star')) {
      newAchievements.push('all_3star')
    }

    newProgress.unlockedAchievements = newAchievements
    dispatch({ type: 'UPDATE_PROGRESS', payload: newProgress })
    dispatch({ type: 'SET_GAME_STATE', payload: { result: gameResult, accuracy, wpm, stars, coinsEarned, level } })
    dispatch({ type: 'SET_SCREEN', payload: 'complete' })
  }

  const handleNextLevel = () => {
    const next = getNextLevel(progress.currentWorld, progress.currentLevel, progress.levelsCompleted)
    if (next) {
      dispatch({ type: 'UPDATE_PROGRESS', payload: { ...progress, currentWorld: next.world, currentLevel: next.level } })
      dispatch({ type: 'SET_SCREEN', payload: 'game' })
    } else {
      dispatch({ type: 'SET_SCREEN', payload: 'map' })
    }
  }

  const handleBuy = (itemId) => {
    const item = SHOP_ITEMS.find(i => i.id === itemId)
    if (item && progress.totalCoins >= item.cost && !progress.equippedItems.includes(itemId)) {
      const newAchievements = [...progress.unlockedAchievements]
      const newItems = [...progress.equippedItems, itemId]

      if (newItems.length >= 5 && !newAchievements.includes('shopaholic')) {
        newAchievements.push('shopaholic')
      }

      dispatch({
        type: 'UPDATE_PROGRESS',
        payload: {
          ...progress,
          totalCoins: progress.totalCoins - item.cost,
          equippedItems: newItems,
          unlockedAchievements: newAchievements,
        }
      })
    }
  }

  if (!progressLoaded) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-green-100 via-green-200 to-emerald-300">
      <p className="text-xl text-green-700">加载进度中...</p>
    </div>
  )

  if (screen === 'title') return (
    <div>
      {isExpired && <LockScreen type="expired" />}
      <TitleScreen onContinue={handleContinue} onReset={handleReset} hasProgress={hasProgress} onOpenPassword={() => dispatch({ type: 'SET_SCREEN', payload: 'changePassword' })} />
      <ClockOverlay />
    </div>
  )
  if (screen === 'map') return (
    <div>
      {isExpired && <LockScreen type="expired" />}
      <WorldMap progress={progress} onSelectLevel={handleSelectLevel} worldLocks={worldLocks} />
      <div className="fixed bottom-4 left-0 right-0 flex justify-center gap-4">
        <button onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'shop' })} className="bg-white shadow-md rounded-xl px-5 py-2 text-forest-700 font-display">🏪 商店</button>
        <button onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'fallingLetters' })} className="bg-white shadow-md rounded-xl px-5 py-2 text-forest-700 font-display">🎯 字母雨</button>
        <button onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'achievements' })} className="bg-white shadow-md rounded-xl px-5 py-2 text-forest-700 font-display">🏆 成就</button>
        <button onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'settings' })} className="bg-white shadow-md rounded-xl px-5 py-2 text-forest-700 font-display">⚙️ 管理</button>
      </div>
      <ClockOverlay />
    </div>
  )
  if (screen === 'game') return (
    <div>
      {isExpired && <LockScreen type="expired" />}
      <GameScreen levelId={levelId} levelsCompleted={progress.levelsCompleted} onComplete={handleLevelComplete} onBack={() => dispatch({ type: 'SET_SCREEN', payload: 'map' })} />
      <ClockOverlay />
    </div>
  )
  if (screen === 'complete' && state.gameState) {
    const { result, accuracy, wpm, stars, coinsEarned, level } = state.gameState
    const next = getNextLevel(progress.currentWorld, progress.currentLevel, progress.levelsCompleted)
    return (
      <div>
        {isExpired && <LockScreen type="expired" />}
        <LevelComplete
          result={result} accuracy={accuracy} wpm={wpm}
          stars={stars} coinsEarned={coinsEarned} level={level}
          onNext={next ? handleNextLevel : null}
          onRetry={() => dispatch({ type: 'SET_SCREEN', payload: 'game' })}
          onMap={() => dispatch({ type: 'SET_SCREEN', payload: 'map' })}
        />
        <ClockOverlay />
      </div>
    )
  }
  if (screen === 'shop') return (
    <div>
      {isExpired && <LockScreen type="expired" />}
      <Shop progress={progress} onBuy={handleBuy} onBack={() => dispatch({ type: 'SET_SCREEN', payload: 'map' })} />
      <ClockOverlay />
    </div>
  )
  if (screen === 'achievements') return (
    <div>
      {isExpired && <LockScreen type="expired" />}
      <Achievements unlocked={progress.unlockedAchievements} onBack={() => dispatch({ type: 'SET_SCREEN', payload: 'map' })} />
      <ClockOverlay />
    </div>
  )
  if (screen === 'fallingLetters') return (
    <div>
      {isExpired && <LockScreen type="expired" />}
      <FallingLetters onBack={() => dispatch({ type: 'SET_SCREEN', payload: 'map' })} />
      <ClockOverlay />
    </div>
  )
  if (screen === 'settings') return (
    <div>
      {isExpired && <LockScreen type="expired" />}
      <SettingsPage locks={worldLocks} onToggle={handleToggleLock} onBack={() => dispatch({ type: 'SET_SCREEN', payload: 'map' })} />
      <ClockOverlay />
    </div>
  )
  if (screen === 'changePassword') return (
    <div>
      {isExpired && <LockScreen type="expired" />}
      <ChangePasswordPage onBack={() => dispatch({ type: 'SET_SCREEN', payload: 'title' })} />
      <ClockOverlay />
    </div>
  )

  return (
    <div>
      {isExpired && <LockScreen type="expired" />}
      <TitleScreen onContinue={handleContinue} onReset={handleReset} hasProgress={hasProgress} onOpenPassword={() => dispatch({ type: 'SET_SCREEN', payload: 'changePassword' })} />
      <ClockOverlay />
    </div>
  )
}

function AuthGate({ children }) {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [authScreen, setAuthScreen] = useState('login')
  const [cooldown, setCooldown] = useState(null)

  useEffect(() => {
    if (!user && !loading) navigate('/', { replace: true })
  }, [user, loading])

  useEffect(() => {
    if (!user) {
      setCooldown(null)
      return
    }
    fetch('/api/session/status', {
      headers: { Authorization: `Bearer ${user.token}` }
    }).then(r => r.json()).then(d => {
      setCooldown(d.locked ? d : null)
    }).catch(() => setCooldown(null))
  }, [user?.userId])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-green-100 via-green-200 to-emerald-300">
        <p className="text-xl text-green-700">加载中...</p>
      </div>
    )
  }

  if (!user) {
    if (authScreen === 'login') {
      return <LoginPage onSwitch={() => setAuthScreen('register')} />
    }
    return <RegisterPage onSwitch={() => setAuthScreen('login')} />
  }

  if (cooldown) {
    return <LockScreen type="cooldown" remainingMinutes={cooldown.remainingMinutes} />
  }

  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AuthGate>
          <CountdownProvider>
            <GameProvider>
              <Routes>
                <Route path="*" element={<AppContent />} />
              </Routes>
            </GameProvider>
          </CountdownProvider>
        </AuthGate>
      </AuthProvider>
    </BrowserRouter>
  )
}
