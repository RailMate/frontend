import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { ApiError, GENERIC_ERROR_MESSAGE } from '../api/client'
import { lookupReservation } from '../api/reservations'
import { ReservationView } from '../components/ReservationView'
import { Spinner } from '../components/Spinner'
import { setLastReservation } from '../lib/storage'

/** 예약 조회 (/lookup). 주문번호 + 예약자 이름. docs/06 2.10절 */
export function Lookup() {
  const [orderNo, setOrderNo] = useState('')
  const [bookerName, setBookerName] = useState('')

  const lookup = useMutation({
    mutationFn: (vars: { orderNo: string; bookerName: string }) => lookupReservation(vars.orderNo, vars.bookerName),
    onSuccess: (reservation) => {
      // 결제 후 돌아올 때 필요하다.
      setLastReservation({ orderNo: reservation.orderNo, bookerName: reservation.bookerName })
    },
  })

  const ready = orderNo.trim() !== '' && bookerName.trim() !== ''

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!ready || lookup.isPending) return
    lookup.mutate({ orderNo: orderNo.trim(), bookerName: bookerName.trim() })
  }

  const errorMessage = lookup.error
    ? lookup.error instanceof ApiError
      ? lookup.error.message
      : GENERIC_ERROR_MESSAGE
    : null

  return (
    <main className="page page-card g24">
      <div className="col g8">
        <h1 className="t24">예약 조회</h1>
        <p className="sub">예약할 때 받은 주문번호와 예약자 이름을 입력해 주세요.</p>
      </div>

      <form className="col g24" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="orderNo">주문번호</label>
          <input
            className="input"
            id="orderNo"
            type="text"
            placeholder="예: KN261209-A3F9K2"
            autoComplete="off"
            value={orderNo}
            onChange={(event) => setOrderNo(event.target.value.toUpperCase())}
          />
        </div>
        <div className="field">
          <label htmlFor="bookerName">예약자 이름</label>
          <input
            className="input"
            id="bookerName"
            type="text"
            placeholder="예: 홍길동"
            maxLength={50}
            autoComplete="off"
            value={bookerName}
            onChange={(event) => setBookerName(event.target.value)}
          />
        </div>
        {errorMessage && (
          <p className="notice" role="alert">
            {errorMessage}
          </p>
        )}
        <button type="submit" className="btn btn-primary" disabled={!ready || lookup.isPending}>
          {lookup.isPending && <Spinner />}
          조회하기
        </button>
        <p className="t14 sub">
          주문번호는 예약 완료 화면에서 확인할 수 있습니다. 찾을 수 없다면 주문번호와 이름을 다시 확인해 주세요.
        </p>
      </form>

      {lookup.data && (
        <div className="rule">
          <ReservationView reservation={lookup.data} headingLevel="h2" />
        </div>
      )}
    </main>
  )
}
