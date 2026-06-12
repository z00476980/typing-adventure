import { createContext, useContext, useReducer, useEffect } from 'react'
import { loadProgress, saveProgress, resetProgress as resetStored } from './progressStore'

const GameContext = createContext(null)

const initialState = {
  screen: 'title',
  progress: loadProgress(),
  gameState: null,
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
      return { ...initialState, progress: resetStored() }
    default:
      return state
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    saveProgress(state.progress)
  }, [state.progress])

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
