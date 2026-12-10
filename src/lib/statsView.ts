import type { StatsUsers } from '../api/adminStats'

// 통계 화면에 보여줄 글자와 묶음을 만든다. 서버가 준 건수를 다시 계산하지는 않고, 표시용 비율만 구한다.

/** 정수 퍼센트. 나누는 수가 0이면 null. */
export function percent(part: number, base: number): number | null {
  return base > 0 ? Math.round((part / base) * 100) : null
}

/** "시작 대비 88%". 나누는 수가 0이면 "-". */
export function conversionNote(part: number, base: number, baseLabel: string): string {
  const value = percent(part, base)
  return value === null ? '-' : `${baseLabel} 대비 ${value}%`
}

/** "2026-12" → "2026년 12월", "UNDECIDED" → "미정" */
export function formatTravelMonth(month: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(month)
  return match ? `${match[1]}년 ${Number(match[2])}월` : '미정'
}

/** 월은 날짜순, 미정은 맨 뒤. */
export function sortTravelMonths(items: StatsUsers['travelMonth']): StatsUsers['travelMonth'] {
  const order = (month: string) => (/^\d{4}-\d{2}$/.test(month) ? month : '9999-99')
  return [...items].sort((a, b) => order(a.month).localeCompare(order(b.month)))
}

/** 인원: 4명까지는 그대로, 5명 이상은 한 줄로 묶는다(시안). */
export function groupPeople(items: StatsUsers['people']): { label: string; count: number }[] {
  const rows = [1, 2, 3, 4].map((value) => ({
    label: `${value}명`,
    count: items.find((item) => item.value === value)?.count ?? 0,
  }))
  const more = items.filter((item) => item.value >= 5).reduce((sum, item) => sum + item.count, 0)
  return [...rows, { label: '5명 이상', count: more }]
}

export function total(counts: { count: number }[]): number {
  return counts.reduce((sum, item) => sum + item.count, 0)
}
