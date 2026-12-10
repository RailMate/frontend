import { describe, expect, it } from 'vitest'
import {
  addMonths,
  buildMonth,
  compareMonth,
  daysInMonth,
  diffDays,
  formatFullDate,
  formatKstDateTime,
  formatKstShort,
  formatShortDate,
  formatDateWithDow,
  formatMonthDay,
  parseYmd,
} from './date'

describe('date', () => {
  it('formats a server date without shifting the day', () => {
    expect(formatDateWithDow('2026-12-19')).toBe('12월 19일 (토)')
    expect(formatDateWithDow('2027-01-01')).toBe('1월 1일 (금)')
    expect(formatMonthDay('2027-01-22')).toBe('1월 22일')
  })

  it('rejects malformed dates', () => {
    expect(() => parseYmd('2026-1-9')).toThrow()
  })

  it('knows month lengths including leap years', () => {
    expect(daysInMonth(2026, 12)).toBe(31)
    expect(daysInMonth(2028, 2)).toBe(29)
    expect(daysInMonth(2027, 2)).toBe(28)
  })

  it('moves across year boundaries', () => {
    expect(addMonths(2026, 12, 1)).toEqual({ year: 2027, month: 1 })
    expect(addMonths(2027, 1, -1)).toEqual({ year: 2026, month: 12 })
    expect(compareMonth(2027, 1, 2026, 12)).toBeGreaterThan(0)
  })

  it('builds a month grid starting on Sunday', () => {
    const dec = buildMonth(2026, 12) // 2026-12-01 is a Tuesday
    expect(dec.leading).toBe(2)
    expect(dec.days[0]).toBe('2026-12-01')
    expect(dec.days).toHaveLength(31)
  })
})


describe('date (F4)', () => {
  it('formats a full date with the weekday', () => {
    expect(formatFullDate('2026-12-19')).toBe('2026년 12월 19일 (토)')
  })

  it('counts calendar days between dates', () => {
    expect(diffDays('2026-12-19', '2026-12-26')).toBe(7)
    expect(diffDays('2026-12-19', '2026-12-12')).toBe(-7)
    expect(diffDays('2026-12-31', '2027-01-01')).toBe(1)
  })

  it('shows server timestamps in Seoul time', () => {
    expect(formatKstDateTime('2026-12-09T15:30:00+09:00')).toBe('2026년 12월 9일 15:30')
    expect(formatKstDateTime('2026-12-09T06:32:00Z')).toBe('2026년 12월 9일 15:32')
    expect(formatKstDateTime('2026-12-09T15:00:00Z')).toBe('2026년 12월 10일 00:00')
  })
})

describe('admin table formats', () => {
  it('shows a KST short time', () => {
    expect(formatKstShort('2026-12-09T15:30:00+09:00')).toBe('12.09 15:30')
    expect(formatKstShort('2026-12-09T20:30:00Z')).toBe('12.10 05:30')
  })

  it('shows a short date without shifting the day', () => {
    expect(formatShortDate('2026-12-19')).toBe('12.19')
  })
})
