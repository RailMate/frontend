import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { ReservationInfo, ReservationStatus } from '../api/reservations'
import { formatFullDate, formatKstDateTime } from '../lib/date'
import { formatWon } from '../lib/money'
import { quantityText } from '../lib/quantity'

interface ReservationViewProps {
  reservation: ReservationInfo
  /** 화면 제목 단계. 예약 완료 화면은 h1, 조회 화면의 결과는 h2 */
  headingLevel?: 'h1' | 'h2'
  /** 결제하기 버튼 동작. 없으면(결제 연동 전) 버튼을 비활성화해 보여준다. */
  onPay?: () => void
  paying?: boolean
}

const STATUS_VIEW: Record<ReservationStatus, { tag: string; tagClass: string; title: string }> = {
  RESERVED: { tag: '결제 대기', tagClass: 'tag-wait', title: '예약이 완료되었습니다' },
  PAID: { tag: '결제 완료', tagClass: 'tag-ok', title: '결제가 완료되었습니다' },
  CANCELLED: { tag: '취소', tagClass: 'tag-no', title: '취소된 예약입니다' },
}

/** 예약 내용 카드. 예약 완료 화면과 예약 조회 결과가 같이 쓴다(docs/06 2.7, 2.10절). */
export function ReservationView({ reservation, headingLevel = 'h1', onPay, paying = false }: ReservationViewProps) {
  const [copied, setCopied] = useState(false)
  const view = STATUS_VIEW[reservation.status]
  const Heading = headingLevel

  async function copyOrderNo() {
    try {
      await navigator.clipboard.writeText(reservation.orderNo)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // 복사 권한이 없으면 아무 일도 하지 않는다. 주문번호는 화면에 그대로 보인다.
    }
  }

  return (
    <div className="col g24">
      <div className="col g12 start">
        <span className={`tag ${view.tagClass}`}>{view.tag}</span>
        <Heading className="t24">{view.title}</Heading>
      </div>

      <div className="panel pad-20 col g8">
        <div className="t14 sub">주문번호</div>
        <div className="row between g12">
          <div className="total order-no num">{reservation.orderNo}</div>
          <button type="button" className="btn btn-secondary btn-sm btn-copy" onClick={() => void copyOrderNo()}>
            {copied ? '복사되었습니다' : '복사'}
          </button>
        </div>
        <p className="t14 sub">예약 조회에 필요하니 주문번호를 꼭 적어 두세요. 문자로 발송되지 않습니다.</p>
      </div>

      <div className="col g8">
        <div className="kv">
          <span>상품</span>
          <span>{reservation.productTitle}</span>
        </div>
        <div className="kv">
          <span>출발일</span>
          <span className="num">{formatFullDate(reservation.departDate)}</span>
        </div>
        <div className="kv">
          <span>예약자</span>
          <span>{reservation.bookerName}</span>
        </div>
        {reservation.items.map((item) => (
          <div className="kv" key={item.label}>
            <span>{quantityText(item.label, item.quantity)}</span>
            <span className="num">{formatWon(item.amount)}</span>
          </div>
        ))}
        {reservation.status === 'PAID' && reservation.paidAt && (
          <div className="kv">
            <span>결제 일시</span>
            <span className="num">{formatKstDateTime(reservation.paidAt)}</span>
          </div>
        )}
        <div className="row between rule total-row">
          <span className="b">합계</span>
          <span className="total num">{formatWon(reservation.totalAmount)}</span>
        </div>
      </div>

      {reservation.status === 'RESERVED' &&
        (reservation.payable ? (
          <button type="button" className="btn btn-primary" disabled={!onPay || paying} onClick={onPay}>
            결제하기
          </button>
        ) : (
          <p className="t14 sub">출발일이 지나 결제할 수 없는 예약입니다.</p>
        ))}
      {reservation.status === 'PAID' && (
        <Link className="btn btn-secondary" to="/">
          처음으로
        </Link>
      )}
    </div>
  )
}
