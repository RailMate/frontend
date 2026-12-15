import { useEffect, useRef, useState } from 'react'
import { addMonths, buildMonth, compareMonth, DOW_HEADERS, formatMonthDay, formatYearMonth, parseYmd } from '../lib/date'
import { dayClass } from '../lib/dayClass'
import {
  formatPeriod,
  matchPreset,
  PERIOD_PRESETS,
  presetPeriod,
  STATS_MIN_DATE,
  type Period,
} from '../lib/statsPeriod'

interface PeriodPickerProps {
  period: Period
  /** 한국 시간 기준 오늘. 달력은 오늘까지만 고를 수 있다. */
  today: string
  onChange: (period: Period) => void
}

/** 통계 기간: 전일·금일·7일·14일·전체 버튼과, 달력으로 시작일과 끝일을 고르는 버튼. */
export function PeriodPicker({ period, today, onChange }: PeriodPickerProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const active = matchPreset(period, today)

  // 달력은 바깥을 누르거나 Esc 를 누르면 닫힌다.
  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div className="row g8" style={{ flexWrap: 'wrap' }}>
      <div className="row g8" role="group" aria-label="기간 바로 선택">
        {PERIOD_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="chip"
            aria-pressed={active === preset.id}
            onClick={() => {
              setOpen(false)
              onChange(presetPeriod(preset.id, today))
            }}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <div className="prange" ref={rootRef}>
        <button
          type="button"
          className="input prange-btn num"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`기간 선택, 지금은 ${formatPeriod(period)}`}
          onClick={() => setOpen((value) => !value)}
        >
          <span>{formatPeriod(period)}</span>
          <span className="sub" aria-hidden="true">
            ▾
          </span>
        </button>
        {open && (
          <RangeCalendar
            min={STATS_MIN_DATE}
            max={today}
            period={period}
            onPick={(next) => {
              setOpen(false)
              onChange(next)
            }}
          />
        )}
      </div>
    </div>
  )
}

interface RangeCalendarProps {
  min: string
  max: string
  period: Period
  onPick: (period: Period) => void
}

/** 시작일과 끝일을 차례로 누르는 한 달 달력. 같은 날을 두 번 누르면 하루짜리 기간이 된다. */
function RangeCalendar({ min, max, period, onPick }: RangeCalendarProps) {
  const minYm = parseYmd(min)
  const maxYm = parseYmd(max)
  const startYm = parseYmd(period.to || max)
  const [view, setView] = useState({ year: startYm.year, month: startYm.month })
  const [anchor, setAnchor] = useState<string | null>(null)

  const { leading, days } = buildMonth(view.year, view.month)
  const canPrev = compareMonth(view.year, view.month, minYm.year, minYm.month) > 0
  const canNext = compareMonth(view.year, view.month, maxYm.year, maxYm.month) < 0

  function pick(date: string) {
    if (anchor === null) {
      setAnchor(date)
      return
    }
    onPick(date < anchor ? { from: date, to: anchor } : { from: anchor, to: date })
  }

  function rangeClass(date: string): string {
    if (anchor !== null) return date === anchor ? ' s e' : ''
    if (!period.from || !period.to) return ''
    if (date === period.from && date === period.to) return ' s e'
    if (date === period.from) return ' s'
    if (date === period.to) return ' e'
    return date > period.from && date < period.to ? ' in' : ''
  }

  return (
    <div className="rcal" role="dialog" aria-label="기간 선택">
      <div className="row between">
        <button
          type="button"
          className="rcal-nav"
          aria-label="이전 달"
          disabled={!canPrev}
          onClick={() => setView(addMonths(view.year, view.month, -1))}
        >
          ‹
        </button>
        <span className="m num" aria-live="polite">
          {formatYearMonth(view.year, view.month)}
        </span>
        <button
          type="button"
          className="rcal-nav"
          aria-label="다음 달"
          disabled={!canNext}
          onClick={() => setView(addMonths(view.year, view.month, 1))}
        >
          ›
        </button>
      </div>
      <div className="rcal-grid">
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
            className={`rday${dayClass(date)}${rangeClass(date)}`}
            aria-pressed={date === period.from || date === period.to || date === anchor}
            disabled={date < min || date > max}
            onClick={() => pick(date)}
          >
            {Number(date.slice(8))}
          </button>
        ))}
      </div>
      <p className="t12 sub" style={{ marginTop: 10 }}>
        {anchor === null
          ? '시작일을 누르세요.'
          : `${formatMonthDay(anchor)}부터 · 끝일을 누르세요. 같은 날을 한 번 더 누르면 하루만 선택돼요.`}
      </p>
    </div>
  )
}
