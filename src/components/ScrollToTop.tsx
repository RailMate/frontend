import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** 화면(경로)이 바뀌면 맨 위로 올린다. 같은 경로 안의 쿼리 변경에는 움직이지 않는다. */
export function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}
