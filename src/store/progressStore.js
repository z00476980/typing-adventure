const STORAGE_KEY = 'typing-adventure-progress'

const defaultProgress = {
  currentWorld: 1,
  currentLevel: 1,
  levelsCompleted: {},
  totalCoins: 0,
  equippedItems: [],
  unlockedAchievements: [],
  lastPlayed: null,
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? { ...defaultProgress, ...JSON.parse(raw) } : { ...defaultProgress }
  } catch {
    return { ...defaultProgress }
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Storage quota exceeded or unavailable — silently ignore
  }
}

export function resetProgress() {
  localStorage.removeItem(STORAGE_KEY)
  return { ...defaultProgress }
}

export function getNextLevel(currentWorld, currentLevel, levelsCompleted) {
  if (currentLevel < 10) return { world: currentWorld, level: currentLevel + 1 }
  if (currentWorld < 4) return { world: currentWorld + 1, level: 1 }
  return null
}
