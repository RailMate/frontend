import { apiFetch } from './client'
import type { ReservationInfo, ReservationStatus } from './reservations'

// docs/05-api.md 7절 (관리자 API). 통계(7.5절)는 F7에서 더한다.

export interface AdminLoginResponse {
  accessToken: string
  /** 초 단위 유효 시간 */
  expiresIn: number
}

export function adminLogin(username: string, password: string): Promise<AdminLoginResponse> {
  return apiFetch<AdminLoginResponse>('/api/admin/login', { method: 'POST', body: { username, password } })
}

export interface AdminReservationQuery {
  /** 주문번호, 예약자 이름, 상품명 중 하나에 포함 */
  keyword?: string
  status?: ReservationStatus
  /** 예약일 범위 (YYYY-MM-DD, 양 끝 포함) */
  from?: string
  to?: string
  includeDummy?: boolean
  page?: number
  size?: number
}

export interface AdminReservationRow {
  id: number
  orderNo: string
  bookerName: string
  bookerPhone: string
  productTitle: string
  departDate: string
  totalPeople: number
  totalAmount: number
  status: ReservationStatus
  reservedAt: string
  isDummy: boolean
}

export interface AdminReservationPage {
  content: AdminReservationRow[]
  page: number
  size: number
  totalElements: number
}

export function listAdminReservations(query: AdminReservationQuery): Promise<AdminReservationPage> {
  return apiFetch<AdminReservationPage>('/api/admin/reservations', {
    query: { ...query, includeDummy: query.includeDummy ? true : undefined },
  })
}

export interface AdminPayment {
  provider: 'TOSS' | 'ADMIN'
  /** 관리자 처리는 수단이 없을 수 있다 */
  method: string | null
  amount: number
  status: string
  approvedAt: string | null
}

export interface AdminRecommendation {
  sessionId: string
  ageBand: string
  gender: string
  departRegion: string
}

/** 7.3절: 예약 정보(5.3절)에 관리자용 필드를 더한 응답 */
export interface AdminReservationDetail extends ReservationInfo {
  id: number
  isDummy: boolean
  cancelledAt: string | null
  /** 추천을 거치지 않은 예약이면 null */
  recommendation: AdminRecommendation | null
  payments: AdminPayment[]
}

export function getAdminReservation(id: number): Promise<AdminReservationDetail> {
  return apiFetch<AdminReservationDetail>(`/api/admin/reservations/${id}`)
}

/** 7.4절. 바꿀 수 있는 값은 RESERVED → PAID, RESERVED·PAID → CANCELLED 뿐이다. */
export function changeAdminReservationStatus(
  id: number,
  status: Exclude<ReservationStatus, 'RESERVED'>,
): Promise<AdminReservationDetail> {
  return apiFetch<AdminReservationDetail>(`/api/admin/reservations/${id}/status`, {
    method: 'PATCH',
    body: { status },
  })
}
