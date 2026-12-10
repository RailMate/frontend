import { useEffect, useState } from 'react'

/** active 가 true 인 채로 delayMs 가 지나면 true. 잠든 서버 안내 문구를 띄울 때 쓴다. */
export function useSlowFlag(active: boolean, delayMs = 3000): boolean {
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    if (!active) return
    const timer = window.setTimeout(() => setSlow(true), delayMs)
    return () => {
      window.clearTimeout(timer)
      setSlow(false)
    }
  }, [active, delayMs])

  return active && slow
}
