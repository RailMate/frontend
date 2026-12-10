import { describe, expect, it } from 'vitest'
import { formatWon } from './money'

describe('formatWon', () => {
  it('adds thousands separators and the won suffix', () => {
    expect(formatWon(0)).toBe('0원')
    expect(formatWon(900)).toBe('900원')
    expect(formatWon(59000)).toBe('59,000원')
    expect(formatWon(1234567)).toBe('1,234,567원')
  })
})
