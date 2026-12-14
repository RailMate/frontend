import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  changeAdminReservationStatus,
  getAdminReservation,
  type AdminReservationDetail as Detail,
} from '../api/admin'
import { ApiError, GENERIC_ERROR_MESSAGE } from '../api/client'
import { getConditionsMeta, type CodeLabel } from '../api/meta'
import type { ReservationStatus } from '../api/reservations'
import { ErrorBox } from '../components/ErrorBox'
import { Loading } from '../components/Loading'
import { Modal } from '../components/Modal'
import { Spinner } from '../components/Spinner'
import { formatFullDate, formatKstDateTime } from '../lib/date'
import { formatWon } from '../lib/money'
import { formatPhone } from '../lib/phone'
import { StatusTag } from './StatusTag'

type TargetStatus = Exclude<ReservationStatus, 'RESERVED'>

const PROVIDER_LABEL: Record<string, string> = { TOSS: '토스', ADMIN: '관리자' }

function labelOf(list: CodeLabel[] | undefined, code: string): string {
  return list?.find((item) => item.code === code)?.label ?? code
}

export function AdminReservationDetail() {
  const { id } = useParams()
  const location = useLocation()
  const reservationId = /^\d+$/.test(id ?? '') ? Number(id) : null
  // 목록에서 넘어올 때 실어 둔 검색 조건. 직접 들어왔으면 없다.
  const backSearch = (location.state as { search?: string } | null)?.search ?? ''

  const query = useQuery({
    queryKey: ['admin', 'reservation', reservationId],
    queryFn: () => getAdminReservation(reservationId as number),
    enabled: reservationId !== null,
  })
  const meta = useQuery({ queryKey: ['meta', 'conditions'], queryFn: getConditionsMeta })

  const back = (
    <Link className="t14" to={`/admin/reservations${backSearch}`}>
      ← 예약 목록으로
    </Link>
  )

  if (reservationId === null) {
    return (
      <>
        {back}
        <p className="state sub">예약을 찾을 수 없습니다.</p>
      </>
    )
  }
  if (query.isPending) {
    return (
      <>
        {back}
        <Loading label="예약을 불러오는 중입니다" />
      </>
    )
  }
  if (query.isError) {
    return (
      <>
        {back}
        <ErrorBox error={query.error} onRetry={() => void query.refetch()} />
      </>
    )
  }

  const reservation = query.data
  const recommendation = reservation.recommendation

  return (
    <>
      {back}
      <div className="row g12">
        <h1 className="t24 num">{reservation.orderNo}</h1>
        <StatusTag status={reservation.status} />
        {reservation.isDummy && <span className="tag tag-plain">더미</span>}
      </div>

      <div className="agrid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', alignItems: 'start' }}>
        <Section title="예약 정보">
          <Row label="예약자" value={reservation.bookerName} />
          <Row label="연락처" value={formatPhone(reservation.bookerPhone)} num />
          <Row label="상품" value={reservation.productTitle} />
          <Row label="출발일" value={formatFullDate(reservation.departDate)} num />
          <Row label="예약일시" value={formatKstDateTime(reservation.reservedAt)} num />
          <Row label="결제일시" value={reservation.paidAt ? formatKstDateTime(reservation.paidAt) : '-'} num />
          <Row label="취소일시" value={reservation.cancelledAt ? formatKstDateTime(reservation.cancelledAt) : '-'} num />
        </Section>

        <Section title="가격 내역">
          <table className="tbl">
            <thead>
              <tr>
                <th>가격 종류</th>
                <th className="r">단가</th>
                <th className="r">수량</th>
                <th className="r">금액</th>
              </tr>
            </thead>
            <tbody>
              {reservation.items.map((item) => (
                <tr key={item.label}>
                  <td>{item.label}</td>
                  <td className="r num">{formatWon(item.unitPrice)}</td>
                  <td className="r num">{item.quantity}</td>
                  <td className="r num">{formatWon(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="row between rule">
            <span className="b">합계 ({reservation.totalPeople}명)</span>
            <span className="b num" style={{ fontSize: 18 }}>
              {formatWon(reservation.totalAmount)}
            </span>
          </div>
        </Section>

        <Section title="결제 정보">
          {reservation.payments.length === 0 ? (
            <p className="sub">결제 내역이 없습니다.</p>
          ) : (
            <table className="tbl">
              <thead>
                <tr>
                  <th>결제 수단</th>
                  <th className="r">금액</th>
                  <th>승인 일시</th>
                  <th>처리 방식</th>
                </tr>
              </thead>
              <tbody>
                {reservation.payments.map((payment, index) => (
                  <tr key={index}>
                    <td>{payment.method ?? '-'}</td>
                    <td className="r num">{formatWon(payment.amount)}</td>
                    <td className="num">{payment.approvedAt ? formatKstDateTime(payment.approvedAt) : '-'}</td>
                    <td>{PROVIDER_LABEL[payment.provider] ?? payment.provider}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Section>

        {recommendation && (
          <Section title="추천 정보">
            <Row label="연령대" value={labelOf(meta.data?.ageBands, recommendation.ageBand)} />
            <Row label="성별" value={labelOf(meta.data?.genders, recommendation.gender)} />
            <Row label="출발 지역" value={labelOf(meta.data?.departRegions, recommendation.departRegion)} />
          </Section>
        )}
      </div>

      <StatusActions reservation={reservation} />
    </>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="acard col g16" aria-label={title}>
      <h2 className="ah2">{title}</h2>
      {children}
    </section>
  )
}

function Row({ label, value, num }: { label: string; value: string; num?: boolean }) {
  return (
    <div className="kv">
      <span>{label}</span>
      <span className={num ? 'num' : undefined}>{value}</span>
    </div>
  )
}

const ACTIONS: Record<ReservationStatus, { target: TargetStatus; label: string; secondary: boolean }[]> = {
  RESERVED: [
    { target: 'PAID', label: '결제 완료 처리', secondary: false },
    { target: 'CANCELLED', label: '예약 취소', secondary: true },
  ],
  PAID: [{ target: 'CANCELLED', label: '예약 취소', secondary: true }],
  CANCELLED: [],
}

function confirmText(target: TargetStatus, isDummy: boolean): string {
  if (target === 'PAID') return '이 예약을 결제 완료로 처리하시겠습니까?'
  // 더미 예약은 좌석을 차지하지 않으므로 반환 문구를 뺀다.
  return isDummy ? '이 예약을 취소하시겠습니까?' : '이 예약을 취소하시겠습니까? 좌석이 반환됩니다.'
}

function StatusActions({ reservation }: { reservation: Detail }) {
  const queryClient = useQueryClient()
  const [target, setTarget] = useState<TargetStatus | null>(null)
  const actions = ACTIONS[reservation.status]

  const change = useMutation({
    mutationFn: (status: TargetStatus) => changeAdminReservationStatus(reservation.id, status),
    onSuccess: (updated) => {
      queryClient.setQueryData(['admin', 'reservation', reservation.id], updated)
      void queryClient.invalidateQueries({ queryKey: ['admin', 'reservations'] })
      setTarget(null)
    },
    onError: () => {
      // 화면이 보던 상태가 서버와 달라서 거절됐을 수 있으니 최신 값을 다시 받는다.
      void queryClient.invalidateQueries({ queryKey: ['admin', 'reservation', reservation.id] })
    },
  })

  function close() {
    if (change.isPending) return
    setTarget(null)
    change.reset()
  }

  useEffect(() => {
    if (target === null) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !change.isPending) {
        setTarget(null)
        change.reset()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [target, change])

  const errorMessage = change.error
    ? change.error instanceof ApiError
      ? change.error.message
      : GENERIC_ERROR_MESSAGE
    : null

  return (
    <section className="acard col g16" aria-label="상태 변경">
      <h2 className="ah2">상태 변경</h2>
      {actions.length === 0 ? (
        <p className="sub">취소된 예약은 상태를 바꿀 수 없습니다.</p>
      ) : (
        <div className="row g8">
          {actions.map((action) => (
            <button
              key={action.target}
              type="button"
              className={`btn ${action.secondary ? 'btn-secondary' : 'btn-primary'}`}
              onClick={() => {
                change.reset()
                setTarget(action.target)
              }}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}

      {target && (
        <Modal label="상태 변경 확인">
          <p className="b" style={{ fontSize: 16 }}>
            {confirmText(target, reservation.isDummy)}
          </p>
          {errorMessage && (
            <p className="notice" role="alert" style={{ width: '100%' }}>
              {errorMessage}
            </p>
          )}
          <button
            type="button"
            className="btn btn-primary"
            disabled={change.isPending}
            autoFocus
            onClick={() => change.mutate(target)}
          >
            {change.isPending && <Spinner />}
            {change.isPending ? '처리 중…' : '확인'}
          </button>
          <button type="button" className="btn btn-secondary" disabled={change.isPending} onClick={close}>
            닫기
          </button>
        </Modal>
      )}
    </section>
  )
}
