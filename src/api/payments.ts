import { apiFetch } from './client'
import type { ReservationInfo } from './reservations'

// docs/05-api.md 6.2절

export interface ConfirmPaymentRequest {
  paymentKey: string
  orderId: string
  /** successUrl 쿼리로 받은 값을 그대로 보낸다. 서버가 예약 금액과 맞는지 검증한다. */
  amount: number
}

/** 결제 승인. 성공하면 결제 완료 상태의 예약 정보를 돌려준다. */
export function confirmPayment(body: ConfirmPaymentRequest): Promise<ReservationInfo> {
  return apiFetch<ReservationInfo>('/api/payments/confirm', { method: 'POST', body })
}
