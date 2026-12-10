import type { TossPaymentsWidgets } from '@tosspayments/tosspayments-sdk'
import { useCallback, useEffect, useState } from 'react'
import type { ReservationInfo } from '../api/reservations'
import {
  isUserCancel,
  mountPaymentWidget,
  PAYMENT_SETUP_MESSAGE,
  PaymentSetupError,
  requestWidgetPayment,
} from './toss'

const LOAD_FAILED_MESSAGE = '결제 화면을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'
const START_FAILED_MESSAGE = '결제창을 열지 못했습니다. 잠시 후 다시 시도해 주세요.'
const PREPARING_MESSAGE = '결제 화면을 준비하고 있습니다. 잠시 후 다시 눌러 주세요.'

interface WidgetState {
  /** 어떤 금액·시도에 대한 결과인지. 지금 값과 다르면 아직 불러오는 중이다. */
  key: string
  widgets: TossPaymentsWidgets | null
  loadError: string | null
  agreed: boolean
}

/** SDK 오류는 구매자가 고칠 수 있는 안내(결제수단 선택, 약관 동의 등)를 message 에 담아 준다. */
function sdkMessage(error: unknown): string | null {
  if (typeof error !== 'object' || error === null) return null
  const { code, message } = error as { code?: unknown; message?: unknown }
  return typeof code === 'string' && typeof message === 'string' && message ? message : null
}

/**
 * 주문서형 결제 위젯과 "결제하기" 동작(docs/06 2.7절).
 * 위젯을 그리고, 필수 약관에 동의하지 않은 동안은 결제하기를 막는다. 결제창을 띄우는 동안도 막고, 창을 닫으면 다시 켠다.
 */
export function useTossPay(reservation: Pick<ReservationInfo, 'orderNo' | 'totalAmount' | 'productTitle'>) {
  const { orderNo, totalAmount, productTitle } = reservation
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<WidgetState | null>(null)
  const [paying, setPaying] = useState(false)
  const [payError, setPayError] = useState<string | null>(null)

  const key = `${totalAmount}:${attempt}`

  useEffect(() => {
    let cancelled = false
    let mounted: { destroy: () => Promise<void> } | null = null

    mountPaymentWidget({
      totalAmount,
      isCancelled: () => cancelled,
      onAgreementChange: (agreed) => {
        if (!cancelled) setState((prev) => (prev && prev.key === key ? { ...prev, agreed } : prev))
      },
    })
      .then((handle) => {
        if (!handle) return
        mounted = handle
        // 약관 위젯은 처음 그릴 때 동의 이벤트를 보내지 않고 상태를 읽는 방법도 없다.
        // 처음에는 켜 두고 이벤트로 끄고 켠다. 동의가 빠졌으면 결제 요청 때 SDK 가 안내 오류를 준다.
        setState({ key, widgets: handle.widgets, loadError: null, agreed: true })
      })
      .catch((error: unknown) => {
        if (cancelled) return
        console.error(error)
        setState({
          key,
          widgets: null,
          loadError: error instanceof PaymentSetupError ? PAYMENT_SETUP_MESSAGE : LOAD_FAILED_MESSAGE,
          agreed: false,
        })
      })

    return () => {
      cancelled = true
      void mounted?.destroy()
    }
  }, [totalAmount, key])

  // 토스 결제창에서 뒤로 가기로 돌아오면 화면이 그대로 복원되므로 버튼을 다시 켠다.
  useEffect(() => {
    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) setPaying(false)
    }
    window.addEventListener('pageshow', handlePageShow)
    return () => window.removeEventListener('pageshow', handlePageShow)
  }, [])

  const current = state && state.key === key ? state : null
  const widgets = current?.widgets ?? null

  const pay = useCallback(async () => {
    if (!widgets) return
    setPaying(true)
    setPayError(null)
    try {
      await requestWidgetPayment(widgets, { orderNo, productTitle })
      // 리다이렉트 방식이라 여기까지 오면 곧 화면이 이동한다. 버튼은 그대로 막아 둔다.
    } catch (caught) {
      setPaying(false)
      if (isUserCancel(caught)) return
      console.error(caught)
      // 위젯이 아직 준비 중일 때 누르면 SDK 가 "이미 다른 요청을 수행하고 있어요"라고 답한다.
      const busy = (caught as { code?: unknown } | null)?.code === 'INVALID_METHOD_TRANSACTION'
      setPayError(busy ? PREPARING_MESSAGE : (sdkMessage(caught) ?? START_FAILED_MESSAGE))
    }
  }, [widgets, orderNo, productTitle])

  const retry = useCallback(() => {
    setPayError(null)
    setAttempt((n) => n + 1)
  }, [])

  const status: 'loading' | 'ready' | 'error' = !current ? 'loading' : current.loadError ? 'error' : 'ready'

  return {
    status,
    error: current?.loadError ?? payError,
    agreed: current?.agreed ?? false,
    canPay: status === 'ready' && current?.agreed === true && !paying,
    paying,
    pay,
    retry,
  }
}
