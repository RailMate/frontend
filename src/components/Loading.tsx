import { useSlowFlag } from '../lib/useSlowFlag'

interface LoadingProps {
  label?: string
}

/** 응답이 이보다 빠르면 "불러오는 중" 문구를 아예 보이지 않아 화면이 번쩍이지 않게 한다. */
const SHOW_AFTER_MS = 250

/** 불러오는 중 표시. 3초 넘게 걸리면 서버를 깨우는 중이라는 안내를 덧붙인다(docs/06 1.3절). */
export function Loading({ label = '불러오는 중입니다' }: LoadingProps) {
  const shown = useSlowFlag(true, SHOW_AFTER_MS)
  const slow = useSlowFlag(true)

  return (
    <div className="col g8 state" role="status" aria-live="polite">
      {shown && <p className="sub">{label}</p>}
      {slow && <p className="t14 sub">잠시만 기다려 주세요. 서버를 깨우는 중입니다.</p>}
    </div>
  )
}
