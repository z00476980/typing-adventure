import { describe, it, expect } from 'vitest'
import { LEVELS, WORLDS } from './curriculum'

describe('curriculum', () => {
  it('has 40 levels', () => expect(LEVELS).toHaveLength(40))
  it('each level has unique id', () => {
    const ids = LEVELS.map(l => l.id)
    expect(new Set(ids).size).toBe(40)
  })
  it('each level belongs to a valid world', () => {
    LEVELS.forEach(l => expect([1,2,3,4]).toContain(l.world))
  })
  it('each level has targets', () => {
    LEVELS.forEach(l => expect(l.targets.length).toBeGreaterThan(0))
  })
  it('has 4 worlds', () => expect(WORLDS).toHaveLength(4))
  it('each level has starThresholds with accuracy[3]', () => {
    LEVELS.forEach(l => {
      expect(l.starThresholds).toBeDefined()
      expect(l.starThresholds.accuracy).toHaveLength(3)
      expect(l.starThresholds.accuracy[0]).toBeLessThan(l.starThresholds.accuracy[1])
      expect(l.starThresholds.accuracy[1]).toBeLessThan(l.starThresholds.accuracy[2])
    })
  })
  it('each world has exactly 10 levels', () => {
    for (const world of [1,2,3,4]) {
      expect(LEVELS.filter(l => l.world === world)).toHaveLength(10)
    }
  })
  it('level numbers are sequential within each world', () => {
    for (const world of [1,2,3,4]) {
      const worldLevels = LEVELS.filter(l => l.world === world).sort((a,b) => a.level - b.level)
      worldLevels.forEach((l, i) => expect(l.level).toBe(i + 1))
    }
  })
  it('review levels have no duplicate targets', () => {
    LEVELS.filter(l => l.newLetters.length === 0).forEach(l => {
      const unique = new Set(l.targets)
      expect(unique.size).toBe(l.targets.length)
    })
  })
  it('newLetters appear in targets', () => {
    LEVELS.forEach(l => {
      l.newLetters.forEach(letter => {
        const allChars = l.targets.join('')
        expect(allChars).toContain(letter)
      })
    })
  })
})
