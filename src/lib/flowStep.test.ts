import { describe, expect, it } from 'vitest'
import { flowStep } from './flowStep'

describe('flowStep', () => {
  it('성향 찾기는 1단계', () => {
    expect(flowStep('/start')).toBe(1)
    expect(flowStep('/questions/abc-123')).toBe(1)
  })

  it('추천 결과와 상품 상세는 2단계', () => {
    expect(flowStep('/result/abc-123')).toBe(2)
    expect(flowStep('/products/12')).toBe(2)
  })

  it('예약과 예약 완료, 결제 실패는 3단계', () => {
    expect(flowStep('/products/12/reserve')).toBe(3)
    expect(flowStep('/reservations/complete')).toBe(3)
    expect(flowStep('/payment/fail')).toBe(3)
  })

  it('결제 성공은 4단계', () => {
    expect(flowStep('/payment/success')).toBe(4)
  })

  it('흐름 밖의 화면은 0이고 끝의 슬래시는 무시한다', () => {
    expect(flowStep('/')).toBe(0)
    expect(flowStep('/lookup')).toBe(0)
    expect(flowStep('/nowhere')).toBe(0)
    expect(flowStep('/start/')).toBe(1)
  })
})
