import type { ReservationStatus } from '../api/reservations'
import { STATUS_VIEW } from './statusView'

export function StatusTag({ status }: { status: ReservationStatus }) {
  const view = STATUS_VIEW[status]
  return <span className={`tag ${view.className}`}>{view.label}</span>
}
