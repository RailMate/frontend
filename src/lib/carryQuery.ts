/**
 * 결과 화면에서 상품 상세·예약 화면으로 넘기는 값(docs/06 1.4절).
 * 예: ?sessionId=...&people=2&date=2026-12-19. 값이 없는 항목은 뺀다.
 */
export function buildCarryQuery(values: {
  sessionId: string
  people: number
  date: string | null
}): string {
  const params = new URLSearchParams()
  params.set('sessionId', values.sessionId)
  params.set('people', String(values.people))
  if (values.date) params.set('date', values.date)
  return `?${params.toString()}`
}
