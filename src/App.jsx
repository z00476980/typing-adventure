import { useState, useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './store/AuthContext'
import { GameProvider, useGame } from './store/GameContext'
import { LEVELS } from './data/curriculum'
import { getNextLevel } from './store/progressStore'
import { calculateStars, calcAccuracy, calcWpm } from './hooks/useGameEngine'
import TitleScreen from './components/TitleScreen'
import WorldMap from './components/WorldMap'
import GameScreen from './components/GameScreen'
import LevelComplete from './components/LevelComplete'
import Shop from './components/Shop'
import Achievements from './components/Achievements'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ChangePasswordPage from './pages/ChangePasswordPage'

const SCREEN_TO_PATH = {
  title: '/',
  map: '/map',
  game: '/game',
  complete: '/complete',
  shop: '/shop',
  achievements: '/achievements',
  changePassword: '/change-password',
}
const PATH_TO_SCREEN = Object.fromEntries(
  Object.entries(SCREEN_TO_PATH).map(([k, v]) => [v, k])
)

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
  const navigate = useNavigate()
  const { screen, progress, progressLoaded } = state
  const levelId = `${progress.currentWorld}-${progress.currentLevel}`
  const hasProgress = progressLoaded && Object.keys(progress.levelsCompleted).length > 0
  const screenRef = useRef(screen)
  screenRef.current = screen

  // Screen → URL (after progress loaded, on every screen change)
  useEffect(() => {
    if (!progressLoaded) return
    const path = SCREEN_TO_PATH[screen]
    if (path && window.location.pathname !== path) {
      navigate(path)
    }
  }, [screen])

  // Initial load: sync URL to screen after progress loads
  useEffect(() => {
    if (!progressLoaded) return
    const s = PATH_TO_SCREEN[window.location.pathname]
    if (s && s !== screen) {
      dispatch({ type: 'SET_SCREEN', payload: s })
    }
  }, [progressLoaded])

  // Browser back/forward → screen
  useEffect(() => {
    const handler = () => {
      const s = PATH_TO_SCREEN[window.location.pathname]
      if (s) {
        dispatch({ type: 'SET_SCREEN', payload: s })
      }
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

  if (screen === 'title') return <TitleScreen onContinue={handleContinue} onReset={handleReset} hasProgress={hasProgress} onOpenPassword={() => dispatch({ type: 'SET_SCREEN', payload: 'changePassword' })} />
  if (screen === 'map') return (
    <div>
      <WorldMap progress={progress} onSelectLevel={handleSelectLevel} />
      <div className="fixed bottom-4 left-0 right-0 flex justify-center gap-4">
        <button onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'shop' })} className="bg-white shadow-md rounded-xl px-5 py-2 text-forest-700 font-display">🏪 商店</button>
        <button onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'achievements' })} className="bg-white shadow-md rounded-xl px-5 py-2 text-forest-700 font-display">🏆 成就</button>
      </div>
    </div>
  )
  if (screen === 'game') return <GameScreen levelId={levelId} onComplete={handleLevelComplete} onBack={() => dispatch({ type: 'SET_SCREEN', payload: 'map' })} />
  if (screen === 'complete' && state.gameState) {
    const { result, accuracy, wpm, stars, coinsEarned, level } = state.gameState
    const next = getNextLevel(progress.currentWorld, progress.currentLevel, progress.levelsCompleted)
    return (
      <LevelComplete
        result={result} accuracy={accuracy} wpm={wpm}
        stars={stars} coinsEarned={coinsEarned} level={level}
        onNext={next ? handleNextLevel : null}
        onRetry={() => dispatch({ type: 'SET_SCREEN', payload: 'game' })}
        onMap={() => dispatch({ type: 'SET_SCREEN', payload: 'map' })}
      />
    )
  }
  if (screen === 'shop') return <Shop progress={progress} onBuy={handleBuy} onBack={() => dispatch({ type: 'SET_SCREEN', payload: 'map' })} />
  if (screen === 'achievements') return <Achievements unlocked={progress.unlockedAchievements} onBack={() => dispatch({ type: 'SET_SCREEN', payload: 'map' })} />
  if (screen === 'changePassword') return <ChangePasswordPage onBack={() => dispatch({ type: 'SET_SCREEN', payload: 'title' })} />

  return <TitleScreen onContinue={handleContinue} onReset={handleReset} hasProgress={hasProgress} onOpenPassword={() => dispatch({ type: 'SET_SCREEN', payload: 'changePassword' })} />
}

function AuthGate({ children }) {
  const { user, loading } = useAuth()
  const [authScreen, setAuthScreen] = useState('login')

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

  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AuthGate>
          <GameProvider>
            <Routes>
              <Route path="*" element={<AppContent />} />
            </Routes>
          </GameProvider>
        </AuthGate>
      </AuthProvider>
    </BrowserRouter>
  )
}
