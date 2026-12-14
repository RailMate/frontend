import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { listAdminReservations, type AdminReservationRow } from '../api/admin'
import { ErrorBox } from '../components/ErrorBox'
import { Loading } from '../components/Loading'
import { Spinner } from '../components/Spinner'
import { formatKstShort, formatShortDate } from '../lib/date'
import { formatWon } from '../lib/money'
import {
  EMPTY_FILTERS,
  PAGE_SIZE,
  filterError,
  readFilters,
  toApiQuery,
  writeParams,
  type AdminFilters,
} from '../lib/adminQuery'
import { formatPhone } from '../lib/phone'
import { STATUS_OPTIONS } from './statusView'
import { StatusTag } from './StatusTag'

export function AdminReservations() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { filters, page } = readFilters(searchParams)
  // 입력 중인 값. "검색"을 눌러야 주소(=조회 조건)에 반영된다.
  const [draft, setDraft] = useState<AdminFilters>(filters)
  const draftError = filterError(draft)

  const query = useQuery({
    queryKey: ['admin', 'reservations', filters, page],
    queryFn: () => listAdminReservations(toApiQuery(filters, page)),
    placeholderData: keepPreviousData,
  })

  // 주소의 쪽 번호가 마지막 쪽을 넘으면(조건을 바꾼 뒤 등) 마지막 쪽으로 옮긴다.
  const lastPage = query.data ? Math.max(0, Math.ceil(query.data.totalElements / PAGE_SIZE) - 1) : 0
  const outOfRange = query.data !== undefined && !query.isPlaceholderData && page > lastPage
  useEffect(() => {
    if (outOfRange) setSearchParams(writeParams(filters, lastPage), { replace: true })
    // filters 는 매 렌더 새 객체라 주소 문자열로 바뀜을 본다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outOfRange, lastPage, searchParams.toString()])

  function search(event: FormEvent) {
    event.preventDefault()
    if (draftError) return
    setSearchParams(writeParams(draft, 0))
  }

  function reset() {
    setDraft(EMPTY_FILTERS)
    setSearchParams(writeParams(EMPTY_FILTERS, 0))
  }

  function goToPage(next: number) {
    setSearchParams(writeParams(filters, next))
  }

  const data = query.data
  const totalPages = data ? Math.max(1, Math.ceil(data.totalElements / PAGE_SIZE)) : 1

  return (
    <>
      <div className="row between">
        <h1 className="t24">예약 관리</h1>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          {query.isFetching && <Spinner />}
          새로고침
        </button>
      </div>

      <form className="acard row g16" style={{ flexWrap: 'wrap', alignItems: 'flex-end' }} onSubmit={search}>
        <div className="field" style={{ flex: '1 1 240px' }}>
          <label htmlFor="f-keyword">검색어</label>
          <input
            id="f-keyword"
            className="input"
            placeholder="주문번호, 이름, 상품명"
            value={draft.keyword}
            onChange={(event) => setDraft({ ...draft, keyword: event.target.value })}
          />
        </div>
        <div className="field" style={{ flex: '1 1 120px' }}>
          <label htmlFor="f-status">상태</label>
          <select
            id="f-status"
            className="input"
            value={draft.status}
            onChange={(event) => setDraft({ ...draft, status: event.target.value as AdminFilters['status'] })}
          >
            <option value="">전체</option>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field" style={{ flex: '1 1 140px' }}>
          <label htmlFor="f-from">예약일 시작</label>
          <input
            id="f-from"
            className="input num"
            type="date"
            value={draft.from}
            onChange={(event) => setDraft({ ...draft, from: event.target.value })}
          />
        </div>
        <div className="field" style={{ flex: '1 1 140px' }}>
          <label htmlFor="f-to">예약일 끝</label>
          <input
            id="f-to"
            className="input num"
            type="date"
            value={draft.to}
            onChange={(event) => setDraft({ ...draft, to: event.target.value })}
          />
        </div>
        <label className="check">
          <input
            type="checkbox"
            checked={draft.includeDummy}
            onChange={(event) => setDraft({ ...draft, includeDummy: event.target.checked })}
          />
          더미 포함
        </label>
        <div className="row g8">
          <button type="submit" className="btn btn-primary" disabled={draftError !== null}>
            검색
          </button>
          <button type="button" className="btn btn-secondary" onClick={reset}>
            초기화
          </button>
        </div>
        {draftError && (
          <p className="t12" style={{ color: 'var(--red)', flexBasis: '100%' }} role="alert">
            {draftError}
          </p>
        )}
      </form>

      {query.isPending ? (
        <Loading label="예약을 불러오는 중입니다" />
      ) : query.isError && !data ? (
        <ErrorBox error={query.error} onRetry={() => void query.refetch()} />
      ) : data ? (
        <ReservationTable
          rows={data.content}
          totalElements={data.totalElements}
          page={page}
          totalPages={totalPages}
          stale={query.isPlaceholderData}
          onPage={goToPage}
          search={searchParams.toString()}
        />
      ) : null}
    </>
  )
}

interface ReservationTableProps {
  rows: AdminReservationRow[]
  totalElements: number
  page: number
  totalPages: number
  stale: boolean
  onPage: (page: number) => void
  /** 상세에서 돌아올 때 쓰는 현재 검색 쿼리 */
  search: string
}

function ReservationTable({ rows, totalElements, page, totalPages, stale, onPage, search }: ReservationTableProps) {
  const navigate = useNavigate()
  const detailState = { search: search ? `?${search}` : '' }

  return (
    <>
      <div className="acard" style={{ padding: 0, overflowX: 'auto', opacity: stale ? 0.6 : 1 }}>
        {rows.length === 0 ? (
          <p className="state sub">조건에 맞는 예약이 없습니다.</p>
        ) : (
          <table className="tbl">
            <thead>
              <tr>
                <th>주문번호</th>
                <th>예약자</th>
                <th>연락처</th>
                <th>상품명</th>
                <th>출발일</th>
                <th className="r">인원</th>
                <th className="r">금액</th>
                <th>상태</th>
                <th>예약일시</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="row-link"
                  onClick={() => navigate(`/admin/reservations/${row.id}`, { state: detailState })}
                >
                  <td className="num">
                    <Link
                      className="m"
                      to={`/admin/reservations/${row.id}`}
                      state={detailState}
                      onClick={(event) => event.stopPropagation()}
                    >
                      {row.orderNo}
                    </Link>
                    {row.isDummy && <span className="tag tag-plain" style={{ marginLeft: 8 }}>더미</span>}
                  </td>
                  <td>{row.bookerName}</td>
                  <td className="num">{formatPhone(row.bookerPhone)}</td>
                  <td className="cell-title" title={row.productTitle}>
                    {row.productTitle}
                  </td>
                  <td className="num">{formatShortDate(row.departDate)}</td>
                  <td className="r num">{row.totalPeople}</td>
                  <td className="r num m">{formatWon(row.totalAmount)}</td>
                  <td>
                    <StatusTag status={row.status} />
                  </td>
                  <td className="num">{formatKstShort(row.reservedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="row between t14">
        <span className="sub num">
          총 {totalElements.toLocaleString('ko-KR')}건 · {page + 1} / {totalPages}쪽
        </span>
        <div className="row g8">
          <button type="button" className="btn btn-secondary" disabled={page <= 0} onClick={() => onPage(page - 1)}>
            이전
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={page + 1 >= totalPages}
            onClick={() => onPage(page + 1)}
          >
            다음
          </button>
        </div>
      </div>
    </>
  )
}
