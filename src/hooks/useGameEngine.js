export function createGameState(level) {
  return {
    currentTargetIndex: 0,
    charIndex: 0,
    correct: 0,
    incorrect: 0,
    combo: 0,
    maxCombo: 0,
    startTime: Date.now(),
    totalTargets: level.targets.length,
    isComplete: false,
    score: 0,
  }
}

export function processKeystroke(state, key, level) {
  if (state.isComplete) return { state, feedback: 'complete' }

  const currentTarget = level.targets[state.currentTargetIndex]
  const expectedChar = currentTarget[state.charIndex]
  const isCorrect = key.toLowerCase() === expectedChar.toLowerCase()

  const newState = { ...state }

  if (isCorrect) {
    newState.correct += 1
    newState.charIndex += 1
    
    newState.combo += 1
    newState.maxCombo = Math.max(newState.maxCombo, newState.combo)
    
    let coins = 1
    if (newState.combo > 0 && newState.combo % 5 === 0) {
      coins += 3
    }
    newState.score += coins

    if (newState.charIndex >= currentTarget.length) {
      newState.charIndex = 0
      newState.currentTargetIndex += 1
      if (newState.currentTargetIndex >= level.targets.length) {
        newState.isComplete = true
        newState.endTime = Date.now()
      }
    }
  } else {
    newState.incorrect += 1
    newState.combo = 0
  }

  return { state: newState, feedback: isCorrect ? 'correct' : 'incorrect' }
}

export function getCurrentChar(state, level) {
  if (state.isComplete) return null
  const target = level.targets[state.currentTargetIndex]
  return target ? target[state.charIndex] : null
}

export function calculateStars(correct, incorrect, accuracy, thresholds) {
  if (accuracy >= (thresholds.accuracy?.[2] ?? 95)) return 3
  if (accuracy >= (thresholds.accuracy?.[1] ?? 85)) return 2
  return 1
}

export function calcAccuracy(correct, incorrect) {
  const total = correct + incorrect
  return total === 0 ? 100 : Math.round((correct / total) * 100)
}

export function calcWpm(correct, startTime, endTime) {
  const minutes = (endTime - startTime) / 60000
  return minutes > 0 ? Math.round((correct / 5) / minutes) : 0
}
