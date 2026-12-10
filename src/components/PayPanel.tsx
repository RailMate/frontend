import type { ReservationInfo } from '../api/reservations'
import { PAYMENT_AGREEMENT_ID, PAYMENT_METHOD_ID } from '../lib/toss'
import { useTossPay } from '../lib/useTossPay'

/**
 * 결제 영역: 결제수단·약관(토스 위젯)과 "결제하기" 버튼. docs/06 2.7절
 * 결제 대기이고 결제할 수 있는 예약에서만 쓴다.
 */
export function PayPanel({ reservation }: { reservation: ReservationInfo }) {
  const { status, error, agreed, canPay, pay, retry } = useTossPay(reservation)

  return (
    <section className="col g12" aria-label="결제">
      {status === 'loading' && (
        <p className="t14 sub" role="status">
          결제 화면을 불러오는 중입니다
        </p>
      )}
      {/* 토스 위젯이 그려지는 자리. 오류가 났을 때도 비워 둔 채 남긴다. */}
      <div className="pay-widget">
        <div id={PAYMENT_METHOD_ID} />
        <div id={PAYMENT_AGREEMENT_ID} />
      </div>
      {error && (
        <div className="col g8" role="alert">
          <p className="notice">{error}</p>
          {status === 'error' && (
            <button type="button" className="btn btn-secondary" onClick={retry}>
              다시 시도
            </button>
          )}
        </div>
      )}
      <button type="button" className="btn btn-primary" disabled={!canPay} onClick={() => void pay()}>
        결제하기
      </button>
      {status === 'ready' && !agreed && <p className="t14 sub">필수 약관에 동의하면 결제할 수 있어요.</p>}
    </section>
  )
}
