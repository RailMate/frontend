import { apiFetch } from './client'

// docs/05-api.md 5절

export interface ReservationItemRequest {
  priceCode: string
  quantity: number
}

/** 예약 요청. 금액은 보내지 않는다. 서버가 가격표로 다시 계산한다. */
export interface CreateReservationRequest {
  productId: number
  departureSessionId: number
  recommendationSessionId?: string
  bookerName: string
  /** 숫자만 */
  bookerPhone: string
  items: ReservationItemRequest[]
}

export type ReservationStatus = 'RESERVED' | 'PAID' | 'CANCELLED'

export interface ReservationLine {
  label: string
  unitPrice: number
  quantity: number
  amount: number
}

/** 예약 정보 공통 응답(5.3절) */
export interface ReservationInfo {
  orderNo: string
  status: ReservationStatus
  /** 결제하기 버튼을 보여줄지. 화면이 스스로 판단하지 않는다. */
  payable: boolean
  productId: number
  productTitle: string
  productImageUrl: string | null
  departDate: string
  durationLabel: string
  bookerName: string
  bookerPhone: string
  items: ReservationLine[]
  totalPeople: number
  totalAmount: number
  reservedAt: string
  paidAt: string | null
}

export function createReservation(body: CreateReservationRequest): Promise<ReservationInfo> {
  return apiFetch<ReservationInfo>('/api/reservations', { method: 'POST', body })
}

/** 이름을 주소에 넣지 않으려고 POST 다(5.2절). */
export function lookupReservation(orderNo: string, bookerName: string): Promise<ReservationInfo> {
  return apiFetch<ReservationInfo>('/api/reservations/lookup', {
    method: 'POST',
    body: { orderNo, bookerName },
  })
}
