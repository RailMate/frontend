import { useEffect, useRef, useState } from 'react'

/** value 가 바뀌면 이전 값에서 새 값까지 durationMs 동안 부드럽게 변하는 정수. 오르내림 모두. */
export function useAnimatedNumber(value: number, durationMs = 400): number {
  const [display, setDisplay] = useState(value)
  const fromRef = useRef(value)

  useEffect(() => {
    const from = fromRef.current
    if (from === value) return
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs)
      const eased = 1 - Math.pow(1 - t, 3)
      fromRef.current = from + (value - from) * eased
      setDisplay(Math.round(fromRef.current))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, durationMs])

  return display
}
