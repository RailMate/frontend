import { useEffect, useRef, useState } from 'react'
import {
  addMonths,
  buildMonth,
  compareMonth,
  dayOfWeek,
  DOW_HEADERS,
  formatYearMonth,
  parseYmd,
} from '../lib/date'
import { HOLIDAYS } from '../lib/holidays'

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
  const [picking, setPicking] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  // 연·월 선택 창은 바깥을 누르거나 Esc 를 누르면 닫힌다. 달력이 막히면(disabled) 같이 닫는다.
  useEffect(() => {
    if (!picking) return
    function onPointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setPicking(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setPicking(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [picking])
  const pickerOpen = picking && !disabled

  const { leading, days } = buildMonth(view.year, view.month)
  const canPrev = compareMonth(view.year, view.month, minYm.year, minYm.month) > 0
  const canNext = compareMonth(view.year, view.month, maxYm.year, maxYm.month) < 0
  const years = Array.from({ length: maxYm.year - minYm.year + 1 }, (_, i) => minYm.year + i)

  function pickMonth(year: number, month: number) {
    setView({ year, month })
    setPicking(false)
  }

  return (
    <div className="cal" ref={rootRef}>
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
        <button
          type="button"
          className="cal-title num"
          aria-live="polite"
          aria-haspopup="dialog"
          aria-expanded={pickerOpen}
          aria-label={`${formatYearMonth(view.year, view.month)}, 연·월 선택`}
          disabled={disabled}
          onClick={() => setPicking((open) => !open)}
        >
          {formatYearMonth(view.year, view.month)} ▾
        </button>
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

      {pickerOpen && (
        <div className="cal-pop" role="dialog" aria-label="연·월 선택">
          {years.length > 1 && (
            <div className="chips chips-fill" role="group" aria-label="연도">
              {years.map((year) => (
                <button
                  key={year}
                  type="button"
                  className="chip"
                  aria-pressed={year === view.year}
                  onClick={() => setView((v) => ({ year, month: clampMonth(year, v.month) }))}
                >
                  {year}년
                </button>
              ))}
            </div>
          )}
          <div className="cal-months" role="group" aria-label="월">
            {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
              <button
                key={month}
                type="button"
                className="chip"
                aria-pressed={month === view.month}
                disabled={isMonthOutOfRange(view.year, month)}
                onClick={() => pickMonth(view.year, month)}
              >
                {month}월
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="cal-grid">
        {DOW_HEADERS.map((dow, index) => (
          <div key={dow} className={`cal-dow${index === 0 ? ' sun' : index === 6 ? ' sat' : ''}`}>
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
            className={`day${dayClass(date)}`}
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

  function isMonthOutOfRange(year: number, month: number): boolean {
    return compareMonth(year, month, minYm.year, minYm.month) < 0 || compareMonth(year, month, maxYm.year, maxYm.month) > 0
  }

  /** 연도를 바꿀 때, 그 해에 고를 수 없는 달이면 가장 가까운 고를 수 있는 달로 맞춘다. */
  function clampMonth(year: number, month: number): number {
    if (compareMonth(year, month, minYm.year, minYm.month) < 0) return minYm.month
    if (compareMonth(year, month, maxYm.year, maxYm.month) > 0) return maxYm.month
    return month
  }
}

/** 일요일·공휴일은 빨강("sun"), 토요일은 파랑("sat"). 공휴일이 토요일이어도 빨강이 우선한다. */
function dayClass(date: string): string {
  const { year, month, day } = parseYmd(date)
  const dow = dayOfWeek(year, month, day)
  if (dow === 0 || HOLIDAYS.has(date)) return ' sun'
  if (dow === 6) return ' sat'
  return ''
}
