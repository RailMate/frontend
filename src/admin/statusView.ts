import type { ReservationStatus } from '../api/reservations'

export const STATUS_VIEW: Record<ReservationStatus, { label: string; className: string }> = {
  RESERVED: { label: '결제 대기', className: 'tag-wait' },
  PAID: { label: '결제 완료', className: 'tag-ok' },
  CANCELLED: { label: '취소', className: 'tag-no' },
}

export const STATUS_OPTIONS: { value: ReservationStatus; label: string }[] = (
  ['RESERVED', 'PAID', 'CANCELLED'] as const
).map((value) => ({ value, label: STATUS_VIEW[value].label }))
