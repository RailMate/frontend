import { diffDays } from './date'

interface PickableSession {
  id: number
  departDate: string
  bookable: boolean
}

/**
 * 예약 화면에서 기본으로 고를 출발 회차(docs/06 2.6절).
 * 1) 넘어온 회차 id 가 예약 가능하면 그것 2) 희망일이 있으면 가장 가까운 회차(같으면 빠른 쪽)
 * 3) 아니면 가장 빠른 예약 가능 회차. 예약 가능한 회차가 없으면 null.
 */
export function pickDefaultSession<T extends PickableSession>(
  sessions: T[],
  preferred: { sessionId?: number | null; date?: string | null } = {},
): T | null {
  const bookable = sessions.filter((s) => s.bookable).sort((a, b) => a.departDate.localeCompare(b.departDate))
  if (bookable.length === 0) return null

  if (preferred.sessionId != null) {
    const exact = bookable.find((s) => s.id === preferred.sessionId)
    if (exact) return exact
  }
  if (preferred.date) {
    const date = preferred.date
    return bookable.reduce((best, s) =>
      Math.abs(diffDays(date, s.departDate)) < Math.abs(diffDays(date, best.departDate)) ? s : best,
    )
  }
  return bookable[0]
}
