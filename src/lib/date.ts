// 서버가 주는 날짜는 `YYYY-MM-DD` 문자열이다. new Date('2026-12-19') 는 UTC 자정으로 해석되어
// 시간대에 따라 하루가 밀릴 수 있으므로, 문자열을 직접 나눠 쓰고 요일만 UTC 달력으로 계산한다.

const DOW_LABELS = ['일', '월', '화', '수', '목', '금', '토'] as const

export interface Ymd {
  year: number
  month: number // 1~12
  day: number
}

export function parseYmd(value: string): Ymd {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) throw new Error(`Invalid date: ${value}`)
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) }
}

export function toYmd(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** 0(일) ~ 6(토) */
export function dayOfWeek(year: number, month: number, day: number): number {
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay()
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

/** "12월 19일" */
export function formatMonthDay(value: string): string {
  const { month, day } = parseYmd(value)
  return `${month}월 ${day}일`
}

/** "12월 19일 (토)" */
export function formatDateWithDow(value: string): string {
  const { year, month, day } = parseYmd(value)
  return `${month}월 ${day}일 (${DOW_LABELS[dayOfWeek(year, month, day)]})`
}

/** "2026년 12월" */
export function formatYearMonth(year: number, month: number): string {
  return `${year}년 ${month}월`
}

/** month 에 delta 개월을 더한다. */
export function addMonths(year: number, month: number, delta: number): { year: number; month: number } {
  const index = year * 12 + (month - 1) + delta
  return { year: Math.floor(index / 12), month: (index % 12) + 1 }
}

/** (year, month) 를 비교해 a<b 이면 음수, 같으면 0, a>b 이면 양수. */
export function compareMonth(aYear: number, aMonth: number, bYear: number, bMonth: number): number {
  return aYear * 12 + aMonth - (bYear * 12 + bMonth)
}

/** 달력 한 달: 1일 앞의 빈 칸 수와 날짜 목록. 주는 일요일부터 시작한다. */
export function buildMonth(year: number, month: number): { leading: number; days: string[] } {
  const total = daysInMonth(year, month)
  const days = Array.from({ length: total }, (_, i) => toYmd(year, month, i + 1))
  return { leading: dayOfWeek(year, month, 1), days }
}

export const DOW_HEADERS = DOW_LABELS

/** "2026년 12월 19일 (토)" */
export function formatFullDate(value: string): string {
  const { year, month, day } = parseYmd(value)
  return `${year}년 ${month}월 ${day}일 (${DOW_LABELS[dayOfWeek(year, month, day)]})`
}

/** 두 날짜 사이의 일수 차이(b - a). 시간대와 무관하게 달력 날짜끼리만 비교한다. */
export function diffDays(a: string, b: string): number {
  const pa = parseYmd(a)
  const pb = parseYmd(b)
  const ms = Date.UTC(pb.year, pb.month - 1, pb.day) - Date.UTC(pa.year, pa.month - 1, pa.day)
  return Math.round(ms / 86_400_000)
}

/** 서버가 준 ISO 시각(오프셋 포함)을 한국 시간으로 "2026년 12월 9일 15:32" 로 보여준다. */
export function formatKstDateTime(iso: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(iso))
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return `${get('year')}년 ${get('month')}월 ${get('day')}일 ${get('hour')}:${get('minute')}`
}

/** 관리자 표용 짧은 시각 "12.09 15:30" (한국 시간) */
export function formatKstShort(iso: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(iso))
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return `${get('month')}.${get('day')} ${get('hour')}:${get('minute')}`
}

/** "2026-12-19" → "12.19" */
export function formatShortDate(value: string): string {
  const { month, day } = parseYmd(value)
  return `${String(month).padStart(2, '0')}.${String(day).padStart(2, '0')}`
}
