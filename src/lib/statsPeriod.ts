import { formatShortDate, parseYmd, toYmd } from './date'

// 관리자 통계의 기간. 서버는 `from`, `to`를 한국 날짜 기준으로 양 끝을 포함해 해석한다(docs/05 7.5절).
// 빈 문자열은 "제한 없음"이다. 둘 다 비면 전체 기간이다.

export interface Period {
  from: string
  to: string
}

export type PeriodPreset = 'yesterday' | 'today' | 'week' | 'twoWeeks' | 'all'

export const PERIOD_PRESETS: { id: PeriodPreset; label: string }[] = [
  { id: 'yesterday', label: '전일' },
  { id: 'today', label: '금일' },
  { id: 'week', label: '7일' },
  { id: 'twoWeeks', label: '14일' },
  { id: 'all', label: '전체' },
]

/** 브라우저의 현재 시각(`new Date()`)을 한국 시간 날짜로 바꾼 오늘 `YYYY-MM-DD`. 달력은 이 날을 기준으로 열린다. */
export function todayKst(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

/** 날짜에 일수를 더한다. 문자열을 직접 나눠 계산하므로 시간대로 하루가 밀리지 않는다. */
export function addDays(value: string, delta: number): string {
  const { year, month, day } = parseYmd(value)
  const moved = new Date(Date.UTC(year, month - 1, day + delta))
  return toYmd(moved.getUTCFullYear(), moved.getUTCMonth() + 1, moved.getUTCDate())
}

/** 전일과 금일은 하루짜리 기간이고, 7일과 14일은 오늘을 포함해 거꾸로 센다. */
export function presetPeriod(id: PeriodPreset, today: string): Period {
  switch (id) {
    case 'yesterday': {
      const day = addDays(today, -1)
      return { from: day, to: day }
    }
    case 'today':
      return { from: today, to: today }
    case 'week':
      return { from: addDays(today, -6), to: today }
    case 'twoWeeks':
      return { from: addDays(today, -13), to: today }
    case 'all':
      return { from: '', to: '' }
  }
}

/** 지금 기간과 같은 바로 선택 버튼. 없으면 null. */
export function matchPreset(period: Period, today: string): PeriodPreset | null {
  const found = PERIOD_PRESETS.find((preset) => {
    const target = presetPeriod(preset.id, today)
    return target.from === period.from && target.to === period.to
  })
  return found ? found.id : null
}

/** 기간 버튼에 적는 글. "12.09 ~ 12.15", 하루면 "12.15", 둘 다 비면 "전체 기간". */
export function formatPeriod(period: Period): string {
  if (!period.from && !period.to) return '전체 기간'
  if (period.from && period.from === period.to) return formatShortDate(period.from)
  const from = period.from ? formatShortDate(period.from) : '처음'
  const to = period.to ? formatShortDate(period.to) : '오늘'
  return `${from} ~ ${to}`
}
