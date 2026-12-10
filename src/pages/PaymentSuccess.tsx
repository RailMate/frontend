import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { confirmPayment } from '../api/payments'
import { ErrorBox } from '../components/ErrorBox'
import { Loading } from '../components/Loading'
import { Modal } from '../components/Modal'
import { readSuccessParams, type PaymentSuccessParams } from '../lib/paymentParams'
import { formatWon } from '../lib/money'
import { setLastReservation } from '../lib/storage'

/** 결제 승인 처리 (/payment/success). 토스가 paymentKey, orderId, amount 를 붙여 보낸다. docs/06 2.8절 */
export function PaymentSuccess() {
  const [searchParams] = useSearchParams()
  const params = readSuccessParams(searchParams)

  if (!params) {
    return (
      <main className="page page-card g24">
        <div className="col g16 state" role="alert">
          <p>결제 정보를 확인할 수 없습니다.</p>
          <Link className="btn btn-secondary" to="/reservations/complete">
            예약 내용으로 돌아가기
          </Link>
        </div>
      </main>
    )
  }
  return <ConfirmBody {...params} />
}

function ConfirmBody({ paymentKey, orderId, amount }: PaymentSuccessParams) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // 승인은 한 번만 부른다. 같은 paymentKey 의 요청은 쿼리 하나로 합쳐지므로
  // React 개발 모드의 이중 실행에도 서버 호출은 한 번이다.
  const confirm = useQuery({
    queryKey: ['payment-confirm', paymentKey],
    queryFn: async () => {
      const reservation = await confirmPayment({ paymentKey, orderId, amount })
      // 결제 후 다른 탭으로 돌아온 경우를 대비해 다시 저장한다.
      setLastReservation({ orderNo: reservation.orderNo, bookerName: reservation.bookerName })
      // 예약 완료 화면이 결제 완료 상태를 바로 그리도록 캐시를 갱신한다.
      queryClient.setQueryData(['reservation', reservation.orderNo, reservation.bookerName], reservation)
      return reservation
    },
    staleTime: Infinity,
  })

  function goToReservation() {
    navigate('/reservations/complete', { replace: true })
  }

  return (
    <main className="page page-card g24">
      {confirm.isPending && <Loading label="결제를 확인하고 있습니다" />}

      {confirm.isError && (
        <div className="col g16 state">
          <ErrorBox error={confirm.error} />
          <Link className="btn btn-secondary" to="/reservations/complete">
            예약 내용으로 돌아가기
          </Link>
        </div>
      )}

      {confirm.data && (
        <>
          <div className="col g8 state">
            <p className="sub">결제가 확인되었습니다.</p>
          </div>
          <Modal label="결제 완료">
            <svg
              aria-hidden="true"
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#1B7A4B"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M7.5 12.5l3 3 6-6.5" />
            </svg>
            <div className="t18 b">결제되었습니다</div>
            <div className="sub num">{formatWon(confirm.data.totalAmount)} 결제가 완료되었습니다.</div>
            <button type="button" className="btn btn-primary" autoFocus onClick={goToReservation}>
              확인
            </button>
          </Modal>
        </>
      )}
    </main>
  )
}
