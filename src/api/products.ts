import { apiFetch } from './client'

// docs/05-api.md 4절

export interface PriceType {
  code: string
  label: string
  amount: number
  /** 한 단위가 몇 명인지(예: 2인 1실이면 2) */
  personsPerUnit: number
}

export interface ProductSession {
  id: number
  departDate: string
  /** 그 회차의 성인 기준 가격. 가격표가 없는 상품(sessionPriced)의 예약 단가다. */
  adultPrice: number
  availableSeats: number
  status: string
  /** 출발 확정 */
  confirmed: boolean
  bookable: boolean
}

export interface ProductDetail {
  id: number
  title: string
  hashtags: string
  imageUrl: string | null
  durationLabel: string
  trainType: string
  itinerary: string
  included: string
  bookingType: 'INTERNAL' | 'EXTERNAL_LINK'
  externalUrl: string | null
  saleUnit: string
  /** true 면 단가를 prices[0].amount 가 아니라 선택한 회차의 adultPrice 로 보여준다. */
  sessionPriced: boolean
  prices: PriceType[]
  sessions: ProductSession[]
}

export function getProduct(productId: string | number): Promise<ProductDetail> {
  return apiFetch<ProductDetail>(`/api/products/${encodeURIComponent(String(productId))}`)
}

/** 코레일 사이트로 이동한 기록을 남긴다(4.2절). 응답 204. */
export function recordExternalClick(productId: number, sessionId?: string): Promise<void> {
  return apiFetch<void>(`/api/products/${productId}/external-click`, {
    method: 'POST',
    body: sessionId ? { sessionId } : {},
  })
}
