import { describe, expect, it } from 'vitest'
import { addDays, formatPeriod, matchPreset, presetPeriod, todayKst } from './statsPeriod'

describe('todayKst', () => {
  it('한국 시간 날짜를 돌려준다 (UTC 15시 이후는 다음 날)', () => {
    expect(todayKst(new Date('2026-12-14T14:59:00Z'))).toBe('2026-12-14')
    expect(todayKst(new Date('2026-12-14T15:00:00Z'))).toBe('2026-12-15')
  })
})

describe('addDays', () => {
  it('달과 해를 넘겨도 맞다', () => {
    expect(addDays('2026-12-15', -6)).toBe('2026-12-09')
    expect(addDays('2026-12-01', -1)).toBe('2026-11-30')
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })
})

describe('presetPeriod', () => {
  const today = '2026-12-15'
  it('전일과 금일은 하루짜리 기간이다', () => {
    expect(presetPeriod('yesterday', today)).toEqual({ from: '2026-12-14', to: '2026-12-14' })
    expect(presetPeriod('today', today)).toEqual({ from: today, to: today })
  })
  it('7일과 14일은 오늘을 포함해 센다', () => {
    expect(presetPeriod('week', today)).toEqual({ from: '2026-12-09', to: today })
    expect(presetPeriod('twoWeeks', today)).toEqual({ from: '2026-12-02', to: today })
  })
  it('전체는 둘 다 비운다', () => {
    expect(presetPeriod('all', today)).toEqual({ from: '', to: '' })
  })
})

describe('matchPreset', () => {
  const today = '2026-12-15'
  it('같은 기간이면 그 버튼을 돌려준다', () => {
    expect(matchPreset({ from: today, to: today }, today)).toBe('today')
    expect(matchPreset({ from: '', to: '' }, today)).toBe('all')
    expect(matchPreset({ from: '2026-12-09', to: today }, today)).toBe('week')
  })
  it('달력에서 고른 다른 기간이면 null', () => {
    expect(matchPreset({ from: '2026-12-01', to: '2026-12-05' }, today)).toBeNull()
  })
})

describe('formatPeriod', () => {
  it('기간을 짧게 적는다', () => {
    expect(formatPeriod({ from: '2026-12-09', to: '2026-12-15' })).toBe('12.09 ~ 12.15')
    expect(formatPeriod({ from: '2026-12-15', to: '2026-12-15' })).toBe('12.15')
    expect(formatPeriod({ from: '', to: '' })).toBe('전체 기간')
  })
})
