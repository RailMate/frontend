import { describe, expect, it } from 'vitest'
import { buildCarryQuery, readCarryQuery } from './carryQuery'

describe('buildCarryQuery', () => {
  it('includes the date when there is one', () => {
    expect(buildCarryQuery({ sessionId: 'abc', people: 2, date: '2026-12-19' })).toBe(
      '?sessionId=abc&people=2&date=2026-12-19',
    )
  })

  it('leaves the date out when undecided', () => {
    expect(buildCarryQuery({ sessionId: 'abc', people: 3, date: null })).toBe('?sessionId=abc&people=3')
  })
})


describe('readCarryQuery', () => {
  it('reads valid values', () => {
    const values = readCarryQuery(
      new URLSearchParams('sessionId=abc&people=3&date=2026-12-19&departureSessionId=301'),
    )
    expect(values).toEqual({ sessionId: 'abc', people: 3, date: '2026-12-19', departureSessionId: 301 })
  })

  it('ignores broken values', () => {
    const values = readCarryQuery(new URLSearchParams('people=0&date=tomorrow&departureSessionId=x'))
    expect(values).toEqual({ sessionId: null, people: null, date: null, departureSessionId: null })
  })
})
