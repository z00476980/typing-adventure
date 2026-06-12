import { describe, it, expect, beforeEach } from 'vitest'
import { loadProgress, saveProgress, resetProgress, getNextLevel } from './progressStore'

describe('progressStore', () => {
  beforeEach(() => {
    if (typeof localStorage === 'undefined') {
      const store = {}
      global.localStorage = {
        getItem: (key) => store[key] ?? null,
        setItem: (key, val) => { store[key] = val },
        removeItem: (key) => { delete store[key] },
        clear: () => { Object.keys(store).forEach(k => delete store[k]) },
      }
    }
    localStorage.clear()
  })

  it('returns default progress when empty', () => {
    const p = loadProgress()
    expect(p.currentWorld).toBe(1)
    expect(p.currentLevel).toBe(1)
    expect(p.totalCoins).toBe(0)
  })

  it('saves and loads progress', () => {
    saveProgress({ currentWorld: 2, currentLevel: 3, totalCoins: 100, levelsCompleted: {}, equippedItems: [], unlockedAchievements: [], lastPlayed: null })
    const p = loadProgress()
    expect(p.currentWorld).toBe(2)
    expect(p.totalCoins).toBe(100)
  })

  it('getNextLevel returns next level in same world', () => {
    expect(getNextLevel(1, 3, {})).toEqual({ world: 1, level: 4 })
  })

  it('getNextLevel advances world at level 10', () => {
    expect(getNextLevel(1, 10, {})).toEqual({ world: 2, level: 1 })
  })

  it('getNextLevel returns null after final level', () => {
    expect(getNextLevel(4, 10, {})).toBeNull()
  })

  it('resetProgress clears localStorage and returns defaults', () => {
    saveProgress({ currentWorld: 4, currentLevel: 10, totalCoins: 9999, levelsCompleted: {}, equippedItems: [], unlockedAchievements: [], lastPlayed: null })
    const reset = resetProgress()
    expect(reset.currentWorld).toBe(1)
    expect(reset.totalCoins).toBe(0)
    const loaded = loadProgress()
    expect(loaded.currentWorld).toBe(1)
  })
})
