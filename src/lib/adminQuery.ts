import type { AdminReservationQuery } from '../api/admin'
import type { ReservationStatus } from '../api/reservations'

// 예약 목록의 검색 조건은 주소 쿼리에 둔다. 상세에서 돌아왔을 때 조건이 유지된다(docs/06 3.3절).

export const PAGE_SIZE = 20

export interface AdminFilters {
  keyword: string
  status: ReservationStatus | ''
  /** YYYY-MM-DD 또는 빈 문자열 */
  from: string
  to: string
  includeDummy: boolean
}

export const EMPTY_FILTERS: AdminFilters = { keyword: '', status: '', from: '', to: '', includeDummy: false }

const STATUSES: readonly string[] = ['RESERVED', 'PAID', 'CANCELLED']
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/** 주소 쿼리 → 조건과 쪽(0부터). 알 수 없는 값은 비어 있는 것으로 본다. */
export function readFilters(params: URLSearchParams): { filters: AdminFilters; page: number } {
  const status = params.get('status') ?? ''
  const from = params.get('from') ?? ''
  const to = params.get('to') ?? ''
  const pageNumber = Number(params.get('page') ?? '1')
  return {
    filters: {
      keyword: (params.get('q') ?? '').trim(),
      status: STATUSES.includes(status) ? (status as ReservationStatus) : '',
      from: DATE_PATTERN.test(from) ? from : '',
      to: DATE_PATTERN.test(to) ? to : '',
      includeDummy: params.get('dummy') === '1',
    },
    page: Number.isInteger(pageNumber) && pageNumber >= 1 ? pageNumber - 1 : 0,
  }
}

/** 조건과 쪽(0부터) → 주소 쿼리. 비어 있는 값과 첫 쪽은 넣지 않는다. */
export function writeParams(filters: AdminFilters, page: number): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.keyword.trim()) params.set('q', filters.keyword.trim())
  if (filters.status) params.set('status', filters.status)
  if (filters.from) params.set('from', filters.from)
  if (filters.to) params.set('to', filters.to)
  if (filters.includeDummy) params.set('dummy', '1')
  if (page > 0) params.set('page', String(page + 1))
  return params
}

export function toApiQuery(filters: AdminFilters, page: number): AdminReservationQuery {
  return {
    keyword: filters.keyword || undefined,
    status: filters.status || undefined,
    from: filters.from || undefined,
    to: filters.to || undefined,
    includeDummy: filters.includeDummy,
    page,
    size: PAGE_SIZE,
  }
}

/** 검색 전에 확인할 조건 오류. 문제가 없으면 null. */
export function filterError(filters: AdminFilters): string | null {
  if (filters.from && filters.to && filters.from > filters.to) return '예약일 시작이 끝보다 늦습니다.'
  return null
}
