import { createContext, useContext, useReducer, useEffect } from 'react'
import { loadProgress, saveProgress } from './progressStore'
import { useAuth } from './AuthContext'

const GameContext = createContext(null)

const API = '/api'

export const defaultProgress = () => ({
  currentWorld: 1,
  currentLevel: 1,
  levelsCompleted: {},
  totalCoins: 0,
  equippedItems: [],
  unlockedAchievements: [],
})

const initialState = {
  screen: 'title',
  progress: defaultProgress(),
  gameState: null,
  progressLoaded: false,
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_SCREEN':
      return { ...state, screen: action.payload }
    case 'UPDATE_PROGRESS':
      return { ...state, progress: action.payload }
    case 'SET_GAME_STATE':
      return { ...state, gameState: action.payload }
    case 'RESET_ALL':
      return { ...state, progress: defaultProgress() }
    case 'SET_PROGRESS_INIT':
      return { ...state, progress: action.payload, progressLoaded: true }
    default:
      return state
  }
}

function saveToApi(user, progress) {
  fetch(`${API}/progress`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
    body: JSON.stringify(progress),
  }).catch(() => {})
}

export function GameProvider({ children }) {
  const { user } = useAuth()
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    if (!user) return
    let cancelled = false
    fetch(`${API}/progress`, {
      headers: { Authorization: `Bearer ${user.token}` }
    })
      .then(r => r.json())
      .then(data => {
        if (cancelled) return
        dispatch({ type: 'SET_PROGRESS_INIT', payload: {
          currentWorld: data.currentWorld ?? 1,
          currentLevel: data.currentLevel ?? 1,
          levelsCompleted: data.levelsCompleted ?? {},
          totalCoins: data.totalCoins ?? 0,
          equippedItems: data.equippedItems ?? [],
          unlockedAchievements: data.unlockedAchievements ?? [],
        }})
      })
      .catch(() => {
        if (cancelled) return
        const local = loadProgress()
        dispatch({ type: 'SET_PROGRESS_INIT', payload: local })
      })
    return () => { cancelled = true }
  }, [user])

  useEffect(() => {
    if (!state.progressLoaded) return
    if (user) {
      saveToApi(user, state.progress)
    } else {
      saveProgress(state.progress)
    }
  }, [state.progress, state.progressLoaded, user])

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used within GameProvider')
  return ctx
}
