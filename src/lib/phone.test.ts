import { describe, expect, it } from 'vitest'
import { formatPhone, formatPhoneInput } from './phone'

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

describe('formatPhoneInput', () => {
  it('adds hyphens while typing mobile numbers', () => {
    expect(formatPhoneInput('')).toBe('')
    expect(formatPhoneInput('010')).toBe('010')
    expect(formatPhoneInput('0101')).toBe('010-1')
    expect(formatPhoneInput('0101234')).toBe('010-123-4')
    expect(formatPhoneInput('0101234567')).toBe('010-123-4567')
    expect(formatPhoneInput('01012345678')).toBe('010-1234-5678')
  })

  it('handles Seoul numbers', () => {
    expect(formatPhoneInput('02')).toBe('02')
    expect(formatPhoneInput('0212')).toBe('02-12')
    expect(formatPhoneInput('021234567')).toBe('02-123-4567')
    expect(formatPhoneInput('0212345678')).toBe('02-1234-5678')
    expect(formatPhoneInput('02123456789')).toBe('02-1234-5678')
  })

  it('drops non-digits and extra digits, and accepts pasted hyphenated numbers', () => {
    expect(formatPhoneInput('010-1234-5678')).toBe('010-1234-5678')
    expect(formatPhoneInput('010 1234 5678 99')).toBe('010-1234-5678')
    expect(formatPhoneInput('abc')).toBe('')
  })

  it('lets the last hyphen go when deleting', () => {
    expect(formatPhoneInput('010-')).toBe('010')
  })
})
