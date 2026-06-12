import { useCallback, useRef } from 'react'

export function useSound() {
  const enabledRef = useRef(true)

  function playTone(frequency, duration, type = 'sine') {
    if (!enabledRef.current) return
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = type
      osc.frequency.value = frequency
      gain.gain.value = 0.15
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + duration)
      setTimeout(() => ctx.close(), duration * 1000 + 100)
    } catch {
      // Audio not available — silently ignore
    }
  }

  const playCorrect = useCallback(() => playTone(880, 0.1), [])
  const playIncorrect = useCallback(() => playTone(220, 0.2, 'square'), [])
  const playComplete = useCallback(() => {
    playTone(523, 0.15)
    setTimeout(() => playTone(659, 0.15), 150)
    setTimeout(() => playTone(784, 0.3), 300)
  }, [])
  const playAchievement = useCallback(() => {
    playTone(523, 0.1)
    setTimeout(() => playTone(659, 0.1), 100)
    setTimeout(() => playTone(784, 0.1), 200)
    setTimeout(() => playTone(1047, 0.3), 300)
  }, [])

  const setEnabled = useCallback((v) => { enabledRef.current = v }, [])

  return { playCorrect, playIncorrect, playComplete, playAchievement, setEnabled, enabledRef }
}
