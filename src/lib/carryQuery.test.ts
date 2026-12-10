import { describe, expect, it } from 'vitest'
import { buildCarryQuery } from './carryQuery'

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
