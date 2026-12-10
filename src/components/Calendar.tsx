import { useState } from 'react'
import {
  addMonths,
  buildMonth,
  compareMonth,
  DOW_HEADERS,
  formatYearMonth,
  parseYmd,
} from '../lib/date'

interface CalendarProps {
  /** 선택 가능한 첫 날과 마지막 날 (YYYY-MM-DD, 양 끝 포함) */
  min: string
  max: string
  value: string | null
  onChange: (value: string) => void
  /** true 면 모든 날짜와 달 이동 버튼을 막는다("아직 정하지 않았어요"). */
  disabled?: boolean
}

/** 범위 밖 날짜를 고를 수 없는 한 달 달력. 날짜 문자열은 그대로 비교한다(ISO 형식은 사전순 = 날짜순). */
export function Calendar({ min, max, value, onChange, disabled = false }: CalendarProps) {
  const minYm = parseYmd(min)
  const maxYm = parseYmd(max)
  const startYm = value ? parseYmd(value) : minYm
  const [view, setView] = useState({ year: startYm.year, month: startYm.month })

  const { leading, days } = buildMonth(view.year, view.month)
  const canPrev = compareMonth(view.year, view.month, minYm.year, minYm.month) > 0
  const canNext = compareMonth(view.year, view.month, maxYm.year, maxYm.month) < 0

  return (
    <div className="cal">
      <div className="row between cal-head">
        <button
          type="button"
          className="cal-nav"
          aria-label="이전 달"
          disabled={disabled || !canPrev}
          onClick={() => setView(addMonths(view.year, view.month, -1))}
        >
          ‹
        </button>
        <div className="b num" aria-live="polite">
          {formatYearMonth(view.year, view.month)}
        </div>
        <button
          type="button"
          className="cal-nav"
          aria-label="다음 달"
          disabled={disabled || !canNext}
          onClick={() => setView(addMonths(view.year, view.month, 1))}
        >
          ›
        </button>
      </div>
      <div className="cal-grid">
        {DOW_HEADERS.map((dow) => (
          <div key={dow} className="cal-dow">
            {dow}
          </div>
        ))}
        {Array.from({ length: leading }, (_, i) => (
          <div key={`blank-${i}`} />
        ))}
        {days.map((date) => (
          <button
            key={date}
            type="button"
            className="day"
            aria-pressed={date === value}
            disabled={disabled || date < min || date > max}
            onClick={() => onChange(date)}
          >
            {Number(date.slice(8))}
          </button>
        ))}
      </div>
    </div>
  )
}
