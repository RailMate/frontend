const ORDER_NAME_MAX = 50

/** 결제창에 보이는 주문명. 길면 앞 50자만 쓴다(docs/05 6.1절). */
export function buildOrderName(productTitle: string): string {
  return Array.from(productTitle.trim()).slice(0, ORDER_NAME_MAX).join('')
}

export interface PaymentSuccessParams {
  paymentKey: string
  orderId: string
  amount: number
}

/** 토스가 successUrl 에 붙여 주는 쿼리. 하나라도 없거나 금액이 숫자가 아니면 null. */
export function readSuccessParams(params: URLSearchParams): PaymentSuccessParams | null {
  const paymentKey = params.get('paymentKey')
  const orderId = params.get('orderId')
  const amountText = params.get('amount')
  if (!paymentKey || !orderId || !amountText || !/^\d+$/.test(amountText)) return null
  return { paymentKey, orderId, amount: Number(amountText) }
}

export interface PaymentFailParams {
  code: string | null
  message: string | null
}

/** 토스가 failUrl 에 붙여 주는 쿼리. */
export function readFailParams(params: URLSearchParams): PaymentFailParams {
  return { code: params.get('code'), message: params.get('message') }
}
