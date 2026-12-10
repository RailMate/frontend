import { describe, expect, it } from 'vitest'
import { buildOrderName, readFailParams, readSuccessParams } from './paymentParams'

describe('buildOrderName', () => {
  it('keeps short names as they are', () => {
    expect(buildOrderName('잣향기 푸른숲')).toBe('잣향기 푸른숲')
  })

  it('cuts long names to 50 characters', () => {
    expect(buildOrderName('가'.repeat(80))).toBe('가'.repeat(50))
  })
})

describe('readSuccessParams', () => {
  it('reads the three values Toss appends', () => {
    const params = new URLSearchParams('paymentKey=tgen_1&orderId=KN261210-ABC123&amount=172000')
    expect(readSuccessParams(params)).toEqual({ paymentKey: 'tgen_1', orderId: 'KN261210-ABC123', amount: 172000 })
  })

  it('returns null when a value is missing or the amount is not a number', () => {
    expect(readSuccessParams(new URLSearchParams('orderId=A&amount=1000'))).toBeNull()
    expect(readSuccessParams(new URLSearchParams('paymentKey=k&orderId=A&amount=abc'))).toBeNull()
    expect(readSuccessParams(new URLSearchParams('paymentKey=k&orderId=A&amount=-5'))).toBeNull()
  })
})

describe('readFailParams', () => {
  it('reads code and message, and tolerates their absence', () => {
    expect(readFailParams(new URLSearchParams('code=PAY_PROCESS_CANCELED&message=취소'))).toEqual({
      code: 'PAY_PROCESS_CANCELED',
      message: '취소',
    })
    expect(readFailParams(new URLSearchParams(''))).toEqual({ code: null, message: null })
  })
})
