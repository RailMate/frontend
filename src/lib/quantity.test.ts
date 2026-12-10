import { describe, expect, it } from 'vitest'
import { quantityText } from './quantity'

describe('quantityText', () => {
  it('uses 명 for age-based prices', () => {
    expect(quantityText('만 12세 이상', 2)).toBe('만 12세 이상 2명')
  })

  it('uses 실 for room-based prices', () => {
    expect(quantityText('2인 1실', 2)).toBe('2인 1실 2실')
  })
})
