import { describe, it, expect } from 'vitest'
import { createGameState, processKeystroke, calculateStars, calcAccuracy, calcWpm, getCurrentChar } from './useGameEngine'

describe('useGameEngine', () => {
  const singleLevel = { targets: ['a','a','a','a','a'], starThresholds: { accuracy: [75,85,95] } }
  const wordLevel = { targets: ['cat', 'dog'], starThresholds: { accuracy: [75,85,95] } }

  it('createGameState initializes correctly', () => {
    const gs = createGameState(singleLevel)
    expect(gs.currentTargetIndex).toBe(0)
    expect(gs.charIndex).toBe(0)
    expect(gs.correct).toBe(0)
    expect(gs.incorrect).toBe(0)
    expect(gs.combo).toBe(0)
    expect(gs.maxCombo).toBe(0)
    expect(gs.totalTargets).toBe(5)
    expect(gs.isComplete).toBe(false)
  })

  it('processKeystroke correct match advances charIndex', () => {
    const gs = createGameState(singleLevel)
    const r = processKeystroke(gs, 'a', singleLevel)
    expect(r.state.charIndex).toBe(0)
    expect(r.state.currentTargetIndex).toBe(1)
    expect(r.state.correct).toBe(1)
    expect(r.state.combo).toBe(1)
    expect(r.feedback).toBe('correct')
  })

  it('processKeystroke advances target when word is complete', () => {
    const gs = createGameState(wordLevel)
    let s = gs
    s = processKeystroke(s, 'c', wordLevel).state
    expect(s.currentTargetIndex).toBe(0)
    expect(s.charIndex).toBe(1)
    s = processKeystroke(s, 'a', wordLevel).state
    s = processKeystroke(s, 't', wordLevel).state
    expect(s.currentTargetIndex).toBe(1)
    expect(s.charIndex).toBe(0)
    expect(s.correct).toBe(3)
  })

  it('processKeystroke wrong match increments incorrect without advancing', () => {
    const gs = createGameState(singleLevel)
    const r = processKeystroke(gs, 'b', singleLevel)
    expect(r.state.incorrect).toBe(1)
    expect(r.state.charIndex).toBe(0)
    expect(r.state.combo).toBe(0)
    expect(r.feedback).toBe('incorrect')
  })

  it('processKeystroke detects level completion', () => {
    const gs = createGameState(singleLevel)
    let state = gs
    for (let i = 0; i < 5; i++) {
      state = processKeystroke(state, 'a', singleLevel).state
    }
    expect(state.isComplete).toBe(true)
    expect(state.correct).toBe(5)
  })

  it('combo resets on error', () => {
    const gs = createGameState(singleLevel)
    let s = processKeystroke(gs, 'a', singleLevel).state
    expect(s.combo).toBe(1)
    s = processKeystroke(s, 'a', singleLevel).state
    expect(s.combo).toBe(2)
    s = processKeystroke(s, 'x', singleLevel).state
    expect(s.combo).toBe(0)
  })

  it('getCurrentChar returns correct char', () => {
    const gs = createGameState(wordLevel)
    expect(getCurrentChar(gs, wordLevel)).toBe('c')
    const s1 = processKeystroke(gs, 'c', wordLevel).state
    expect(getCurrentChar(s1, wordLevel)).toBe('a')
  })

  it('score increases with combo bonus', () => {
    const gs = createGameState(singleLevel)
    let s = gs
    s = processKeystroke(s, 'a', singleLevel).state // score 10
    s = processKeystroke(s, 'a', singleLevel).state // score 20
    s = processKeystroke(s, 'a', singleLevel).state // score 30
    s = processKeystroke(s, 'a', singleLevel).state // score 40
    s = processKeystroke(s, 'a', singleLevel).state // score 50 (combo 5 gives +5 = 15 this round)
    expect(s.score).toBeGreaterThan(50)
  })

  it('calculateStars based on accuracy', () => {
    expect(calculateStars(15, 0, 96, singleLevel.starThresholds)).toBe(3)
    expect(calculateStars(14, 1, 90, singleLevel.starThresholds)).toBe(2)
    expect(calculateStars(10, 5, 60, singleLevel.starThresholds)).toBe(1)
  })

  it('calcAccuracy handles perfect', () => {
    expect(calcAccuracy(10, 0)).toBe(100)
  })

  it('calcAccuracy handles mixed', () => {
    expect(calcAccuracy(9, 1)).toBe(90)
  })

  it('calcWpm calculates correctly', () => {
    // 50 correct chars in 1 minute = 10 WPM (50/5)
    expect(calcWpm(50, 0, 60000)).toBe(10)
  })

  it('calcWpm returns 0 when no time elapsed', () => {
    expect(calcWpm(0, 0, 0)).toBe(0)
  })
})
