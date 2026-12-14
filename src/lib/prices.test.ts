import { describe, expect, it } from 'vitest'
import { sortByAgeDesc } from './prices'

describe('sortByAgeDesc', () => {
  it('orders 65+, adult, child', () => {
    const sorted = sortByAgeDesc([{ code: 'ADULT' }, { code: 'CHILD' }, { code: 'SENIOR' }])
    expect(sorted.map((p) => p.code)).toEqual(['SENIOR', 'ADULT', 'CHILD'])
  })

  it('keeps unknown codes in their original order', () => {
    const sorted = sortByAgeDesc([{ code: 'R1' }, { code: 'R2' }])
    expect(sorted.map((p) => p.code)).toEqual(['R1', 'R2'])
  })

  it('does not mutate the input', () => {
    const input = [{ code: 'CHILD' }, { code: 'ADULT' }]
    sortByAgeDesc(input)
    expect(input.map((p) => p.code)).toEqual(['CHILD', 'ADULT'])
  })
})
