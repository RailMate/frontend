import { useEffect } from 'react'
import { wakeServer } from '../api/health'
import { Placeholder } from '../components/Placeholder'

export function Home() {
  // 시작 화면이 열릴 때 잠든 서버를 미리 깨운다(docs/06 2.1절).
  useEffect(() => {
    wakeServer()
  }, [])

  return <Placeholder title="시작" stage="F2" />
}
