import { Link, useSearchParams } from 'react-router-dom'
import { readFailParams } from '../lib/paymentParams'

/** 결제 실패 (/payment/fail). 토스가 code, message 를 붙여 보낸다. 서버 호출은 없다. docs/06 2.9절 */
export function PaymentFail() {
  const [searchParams] = useSearchParams()
  const { message } = readFailParams(searchParams)

  return (
    <main className="page page-card g24">
      <div className="col g12 start">
        <span className="tag tag-no">결제 실패</span>
        <h1 className="t24">결제가 완료되지 않았습니다</h1>
      </div>
      <p className="notice">{message ?? '결제가 취소되었거나 승인되지 않았습니다.'}</p>
      <p className="t14 sub">예약은 결제 대기 상태로 남아 있어요. 예약 내용에서 다시 결제할 수 있습니다.</p>
      <Link className="btn btn-primary" to="/reservations/complete">
        예약 내용으로 돌아가기
      </Link>
    </main>
  )
}
