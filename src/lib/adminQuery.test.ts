import { describe, expect, it } from 'vitest'
import { EMPTY_FILTERS, filterError, readFilters, toApiQuery, writeParams } from './adminQuery'

describe('readFilters', () => {
  it('reads every field and converts the page to zero based', () => {
    const params = new URLSearchParams('q=홍길동&status=PAID&from=2026-12-01&to=2026-12-09&dummy=1&page=3')
    expect(readFilters(params)).toEqual({
      filters: { keyword: '홍길동', status: 'PAID', from: '2026-12-01', to: '2026-12-09', includeDummy: true },
      page: 2,
    })
  })

  it('falls back to empty values for unknown input', () => {
    const params = new URLSearchParams('status=DONE&from=12/01&to=&page=abc')
    expect(readFilters(params)).toEqual({ filters: EMPTY_FILTERS, page: 0 })
  })

  it('treats page 0 or negative as the first page', () => {
    expect(readFilters(new URLSearchParams('page=0')).page).toBe(0)
    expect(readFilters(new URLSearchParams('page=-4')).page).toBe(0)
  })
})

describe('writeParams', () => {
  it('omits empty values and the first page', () => {
    expect(writeParams(EMPTY_FILTERS, 0).toString()).toBe('')
  })

  it('round-trips through readFilters', () => {
    const filters = { keyword: '도라산', status: 'RESERVED' as const, from: '2026-12-01', to: '', includeDummy: true }
    expect(readFilters(writeParams(filters, 4))).toEqual({ filters, page: 4 })
  })
})

describe('toApiQuery', () => {
  it('sends only the fields that are set', () => {
    expect(toApiQuery({ ...EMPTY_FILTERS, keyword: '김' }, 1)).toEqual({
      keyword: '김',
      status: undefined,
      from: undefined,
      to: undefined,
      includeDummy: false,
      page: 1,
      size: 20,
    })
  })
})

describe('filterError', () => {
  it('rejects a start date after the end date', () => {
    expect(filterError({ ...EMPTY_FILTERS, from: '2026-12-10', to: '2026-12-09' })).not.toBeNull()
  })

  it('accepts equal dates and open ranges', () => {
    expect(filterError({ ...EMPTY_FILTERS, from: '2026-12-09', to: '2026-12-09' })).toBeNull()
    expect(filterError({ ...EMPTY_FILTERS, from: '2026-12-09' })).toBeNull()
  })
})
