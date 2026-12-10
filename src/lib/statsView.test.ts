import { describe, expect, it } from 'vitest'
import { conversionNote, formatTravelMonth, groupPeople, percent, sortTravelMonths, total } from './statsView'

describe('percent', () => {
  it('rounds to a whole number', () => {
    expect(percent(281, 320)).toBe(88)
    expect(percent(61, 96)).toBe(64)
  })

  it('is null when the base is zero', () => {
    expect(percent(0, 0)).toBeNull()
  })
})

describe('conversionNote', () => {
  it('names the base step', () => {
    expect(conversionNote(281, 320, '시작')).toBe('시작 대비 88%')
  })

  it('shows a dash without a base', () => {
    expect(conversionNote(0, 0, '시작')).toBe('-')
  })
})

describe('travel months', () => {
  it('formats a month and the undecided marker', () => {
    expect(formatTravelMonth('2026-12')).toBe('2026년 12월')
    expect(formatTravelMonth('2027-01')).toBe('2027년 1월')
    expect(formatTravelMonth('UNDECIDED')).toBe('미정')
  })

  it('sorts by date with undecided last', () => {
    const sorted = sortTravelMonths([
      { month: 'UNDECIDED', count: 1 },
      { month: '2027-01', count: 2 },
      { month: '2026-12', count: 3 },
    ])
    expect(sorted.map((item) => item.month)).toEqual(['2026-12', '2027-01', 'UNDECIDED'])
  })
})

describe('groupPeople', () => {
  it('keeps 1-4 and folds 5 or more together', () => {
    const rows = groupPeople([
      { value: 2, count: 130 },
      { value: 5, count: 20 },
      { value: 8, count: 9 },
    ])
    expect(rows).toEqual([
      { label: '1명', count: 0 },
      { label: '2명', count: 130 },
      { label: '3명', count: 0 },
      { label: '4명', count: 0 },
      { label: '5명 이상', count: 29 },
    ])
  })
})

describe('total', () => {
  it('sums counts', () => {
    expect(total([{ count: 2 }, { count: 3 }])).toBe(5)
    expect(total([])).toBe(0)
  })
})
