import { useQuery } from '@tanstack/react-query'
import { Link, Navigate } from 'react-router-dom'
import { ApiError } from '../api/client'
import { lookupReservation } from '../api/reservations'
import { ErrorBox } from '../components/ErrorBox'
import { Loading } from '../components/Loading'
import { ReservationView } from '../components/ReservationView'
import { getLastReservation } from '../lib/storage'

/** 예약 완료 (/reservations/complete). docs/06 2.7절 */
export function ReservationComplete() {
  const last = getLastReservation()
  if (!last) return <Navigate to="/lookup" replace />
  return <CompleteBody orderNo={last.orderNo} bookerName={last.bookerName} />
}

function CompleteBody({ orderNo, bookerName }: { orderNo: string; bookerName: string }) {
  const reservation = useQuery({
    queryKey: ['reservation', orderNo, bookerName],
    queryFn: () => lookupReservation(orderNo, bookerName),
  })

  return (
    <main className="page page-card g24">
      {reservation.isPending && <Loading />}
      {reservation.isError &&
        (reservation.error instanceof ApiError && reservation.error.status === 404 ? (
          <div className="col g16 state">
            <p>{reservation.error.message}</p>
            <Link className="btn btn-secondary" to="/lookup">
              예약 조회
            </Link>
          </div>
        ) : (
          <ErrorBox error={reservation.error} onRetry={() => void reservation.refetch()} />
        ))}
      {reservation.data && <ReservationView reservation={reservation.data} />}
    </main>
  )
}
