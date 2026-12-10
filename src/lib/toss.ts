import { ANONYMOUS, loadTossPayments, type TossPaymentsWidgets } from '@tosspayments/tosspayments-sdk'
import { buildOrderName } from './paymentParams'

/** 결제 UI를 띄울 수 없는 설정 문제(키 없음, 키 종류 불일치). 고객에게는 공통 문구만 보인다. */
export class PaymentSetupError extends Error {}

export const PAYMENT_SETUP_MESSAGE = '결제를 시작할 수 없습니다. 결제 설정을 확인해 주세요.'

export const PAYMENT_METHOD_ID = 'payment-method'
export const PAYMENT_AGREEMENT_ID = 'payment-agreement'

export interface PaymentWidgetHandle {
  widgets: TossPaymentsWidgets
  destroy: () => Promise<void>
}

interface MountOptions {
  /** 서버가 준 합계. 화면이 계산하지 않는다. */
  totalAmount: number
  /** 이미 화면에서 사라졌으면 true. 그 뒤에는 아무것도 그리지 않는다. */
  isCancelled: () => boolean
  onAgreementChange: (agreedRequiredTerms: boolean) => void
}

/** 결제창을 닫았을 때 SDK 가 던지는 오류인지. 오류 문구 없이 버튼만 다시 켠다. */
export function isUserCancel(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code
  return code === 'USER_CANCEL' || code === 'PAY_PROCESS_CANCELED'
}

/**
 * 주문서형 결제(결제위젯, v2 SDK): 결제수단 UI와 약관 UI를 화면 안에 그린다. docs/05 6.1절
 * 순서는 setAmount → renderPaymentMethods → renderAgreement 다.
 * 화면에는 테스트 클라이언트 키만 둔다. 승인은 서버가 시크릿 키로 한다.
 * 그리기 전에 화면이 사라졌으면(React 개발 모드의 이중 실행 포함) null 을 돌려준다.
 */
export async function mountPaymentWidget(options: MountOptions): Promise<PaymentWidgetHandle | null> {
  const clientKey = import.meta.env.VITE_TOSS_CLIENT_KEY
  if (!clientKey) throw new PaymentSetupError('VITE_TOSS_CLIENT_KEY 가 설정되지 않았습니다.')
  // 주문서형(결제위젯)용 테스트 키만 받는다. 라이브 키와 API 개별 연동 키(test_ck_)는 쓰지 않는다.
  if (!clientKey.startsWith('test_gck_')) {
    throw new PaymentSetupError('VITE_TOSS_CLIENT_KEY 는 결제위젯용 테스트 클라이언트 키(test_gck_...)여야 합니다.')
  }

  const tossPayments = await loadTossPayments(clientKey)
  if (options.isCancelled()) return null

  // 고객 로그인이 없으므로 비회원 결제로 처리한다.
  const widgets = tossPayments.widgets({ customerKey: ANONYMOUS })
  await widgets.setAmount({ currency: 'KRW', value: options.totalAmount })
  if (options.isCancelled()) return null

  // 토스 위젯은 화면에 그려진 뒤에도 iframe 이 "준비됨"을 알리기까지 오래 걸릴 수 있다
  // (느린 네트워크에서 30초 넘게 걸리는 것을 확인했다). 그 신호를 기다리지 않고 그리기만 시작해 두고,
  // 아직 준비되지 않은 채 결제를 누르면 SDK 가 안내 오류를 준다. 그리기 실패는 기록만 한다.
  const paymentMethodWidget = widgets.renderPaymentMethods({ selector: `#${PAYMENT_METHOD_ID}` })
  const agreementWidget = widgets.renderAgreement({ selector: `#${PAYMENT_AGREEMENT_ID}` })
  paymentMethodWidget.catch((error: unknown) => console.warn('결제수단 위젯 준비 실패', error))
  agreementWidget
    .then((widget) => widget.on('agreementStatusChange', (status) => options.onAgreementChange(status.agreedRequiredTerms)))
    .catch((error: unknown) => console.warn('약관 위젯 준비 실패', error))

  const handle: PaymentWidgetHandle = {
    widgets,
    // 그리는 중이어도 끝난 뒤에 지운다. 지우지 않으면 다음에 그릴 때 "약관 위젯은 하나만" 오류가 난다.
    destroy: async () => {
      await Promise.allSettled([
        paymentMethodWidget.then((widget) => widget.destroy()),
        agreementWidget.then((widget) => widget.destroy()),
      ])
    },
  }
  if (options.isCancelled()) {
    void handle.destroy()
    return null
  }
  return handle
}

export interface WidgetPaymentRequest {
  orderNo: string
  productTitle: string
}

/**
 * 고객이 고른 결제수단의 결제창을 띄운다(리다이렉트 방식).
 * 성공하면 {origin}/payment/success, 실패·취소하면 {origin}/payment/fail 로 이동한다.
 */
export async function requestWidgetPayment(widgets: TossPaymentsWidgets, request: WidgetPaymentRequest): Promise<void> {
  await widgets.requestPayment({
    orderId: request.orderNo,
    orderName: buildOrderName(request.productTitle),
    // iframe 방식은 결제창이 완전히 로드될 때까지 회색 막으로 가리는데, 느린 네트워크에서는 한참 걸린다.
    // self 는 현재 탭을 결제창으로 이동시키므로 내용이 오는 대로 보인다(모바일 기본값과 같다).
    windowTarget: 'self',
    successUrl: `${window.location.origin}/payment/success`,
    failUrl: `${window.location.origin}/payment/fail`,
  })
}
