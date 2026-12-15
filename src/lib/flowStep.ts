/** 고객 흐름의 단계: 성향 찾기 → 추천 결과 → 예약 → 결제. 상단 노선 선이 이 단계만큼 차오른다. */
export const FLOW_STEP_COUNT = 4

/** 경로에 해당하는 단계(1~4). 흐름 밖의 화면(시작 홈, 예약 조회, 없는 주소)은 0. */
export function flowStep(pathname: string): number {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  if (path === '/start' || /^\/questions\/[^/]+$/.test(path)) return 1
  if (/^\/result\/[^/]+$/.test(path) || /^\/products\/[^/]+$/.test(path)) return 2
  if (/^\/products\/[^/]+\/reserve$/.test(path) || path === '/reservations/complete' || path === '/payment/fail') return 3
  if (path === '/payment/success') return 4
  return 0
}
