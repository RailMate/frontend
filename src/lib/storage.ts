// 이름·연락처는 localStorage에 저장하지 않는다. sessionStorage에는 주문번호와 이름만 둔다(docs/06 1.4절).

const LAST_RESERVATION_KEY = 'lastReservation'
const ADMIN_TOKEN_KEY = 'adminToken'

export interface LastReservation {
  orderNo: string
  bookerName: string
}

export function getLastReservation(): LastReservation | null {
  const raw = sessionStorage.getItem(LAST_RESERVATION_KEY)
  if (!raw) return null
  try {
    const value = JSON.parse(raw) as Partial<LastReservation>
    if (typeof value.orderNo === 'string' && typeof value.bookerName === 'string') {
      return { orderNo: value.orderNo, bookerName: value.bookerName }
    }
  } catch {
    // 깨진 값은 없는 것으로 본다.
  }
  return null
}

export function setLastReservation(value: LastReservation): void {
  sessionStorage.setItem(LAST_RESERVATION_KEY, JSON.stringify(value))
}

export function getAdminToken(): string | null {
  return sessionStorage.getItem(ADMIN_TOKEN_KEY)
}

export function setAdminToken(token: string): void {
  sessionStorage.setItem(ADMIN_TOKEN_KEY, token)
}

export function clearAdminToken(): void {
  sessionStorage.removeItem(ADMIN_TOKEN_KEY)
}
