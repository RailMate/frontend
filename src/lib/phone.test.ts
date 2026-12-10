import { describe, expect, it } from 'vitest'
import { formatPhone } from './phone'

describe('formatPhone', () => {
  it('formats mobile numbers', () => {
    expect(formatPhone('01012345678')).toBe('010-1234-5678')
    expect(formatPhone('0111234567')).toBe('011-123-4567')
  })

  it('formats Seoul numbers', () => {
    expect(formatPhone('0212345678')).toBe('02-1234-5678')
    expect(formatPhone('021234567')).toBe('02-123-4567')
  })

  it('leaves unknown shapes alone', () => {
    expect(formatPhone('12345')).toBe('12345')
  })
})
