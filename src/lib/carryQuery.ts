/**
 * 결과 화면에서 상품 상세·예약 화면으로, 상세에서 예약으로 넘기는 값(docs/06 1.4절).
 * 예: ?sessionId=...&people=2&date=2026-12-19. 값이 없는 항목은 뺀다.
 * sessionId 는 추천 세션, departureSessionId 는 상세 화면에서 고른 출발 회차다.
 */
export interface CarryValues {
  sessionId?: string | null
  people?: number | null
  date?: string | null
  departureSessionId?: number | null
}

export function buildCarryQuery(values: CarryValues): string {
  const params = new URLSearchParams()
  if (values.sessionId) params.set('sessionId', values.sessionId)
  if (values.people) params.set('people', String(values.people))
  if (values.date) params.set('date', values.date)
  if (values.departureSessionId) params.set('departureSessionId', String(values.departureSessionId))
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

/** 주소 쿼리에서 넘어온 값을 읽는다. 잘못된 값은 없는 것으로 본다. */
export function readCarryQuery(search: URLSearchParams): CarryValues {
  const people = Number(search.get('people'))
  const departureSessionId = Number(search.get('departureSessionId'))
  const date = search.get('date')
  return {
    sessionId: search.get('sessionId') || null,
    people: Number.isInteger(people) && people >= 1 ? people : null,
    date: date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null,
    departureSessionId: Number.isInteger(departureSessionId) && departureSessionId > 0 ? departureSessionId : null,
  }
}
