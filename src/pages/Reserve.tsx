import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ApiError, GENERIC_ERROR_MESSAGE } from '../api/client'
import { getProduct, type ProductDetail } from '../api/products'
import { createReservation } from '../api/reservations'
import { ErrorBox } from '../components/ErrorBox'
import { Loading } from '../components/Loading'
import { Spinner } from '../components/Spinner'
import { ProductImage } from '../components/ProductImage'
import { formatPhoneInput } from '../lib/phone'
import { buildCarryQuery, readCarryQuery } from '../lib/carryQuery'
import { formatDateWithDow } from '../lib/date'
import { formatWon } from '../lib/money'
import { sortByAgeDesc } from '../lib/prices'
import { quantityText } from '../lib/quantity'
import { CountInput } from '../components/CountInput'
import { pickDefaultSession } from '../lib/pickSession'
import { setLastReservation } from '../lib/storage'

const MAX_PER_PRICE = 99

/** 예약하기 (/products/:productId/reserve). docs/06 2.6절. 상품 상세를 다시 불러 최신 좌석으로 그린다. */
export function Reserve() {
  const { productId = '' } = useParams()
  const product = useQuery({
    queryKey: ['product', productId],
    queryFn: () => getProduct(productId),
    staleTime: 0,
    refetchOnMount: 'always',
  })

  if (product.isPending) {
    return (
      <main className="page">
        <Loading />
      </main>
    )
  }

  if (product.isError) {
    const ended = product.error instanceof ApiError && product.error.status === 404
    return (
      <main className="page">
        {ended ? (
          <div className="col g16 state">
            <p>판매가 종료된 상품입니다.</p>
            <Link className="btn btn-primary" to="/">
              처음으로
            </Link>
          </div>
        ) : (
          <ErrorBox error={product.error} onRetry={() => void product.refetch()} />
        )}
      </main>
    )
  }

  // 코레일 열차는 이 시제품에서 예약하지 않는다.
  if (product.data.bookingType === 'EXTERNAL_LINK') {
    return <Navigate to={`/products/${product.data.id}`} replace />
  }
  return <ReserveForm key={product.data.id} product={product.data} />
}

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

function ReserveForm({ product }: { product: ProductDetail }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [search] = useSearchParams()
  const carry = readCarryQuery(search)

  const bookable = product.sessions.filter((s) => s.bookable)
  const [pickedId, setPickedId] = useState<number | null>(null)
  const selected =
    bookable.find((s) => s.id === pickedId) ??
    pickDefaultSession(product.sessions, { sessionId: carry.departureSessionId, date: carry.date })

  // 첫 번째 가격 종류의 기본 수량은 조건에서 입력한 인원(없으면 1), 나머지는 0
  const [quantities, setQuantities] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      product.prices.map((price, index) => [price.code, index === 0 ? Math.min(carry.people ?? 1, MAX_PER_PRICE) : 0]),
    ),
  )
  const [bookerName, setBookerName] = useState('')
  const [bookerPhone, setBookerPhone] = useState('')
  const [touched, setTouched] = useState({ name: false, phone: false })
  const [submitted, setSubmitted] = useState(false)

  const submit = useMutation({
    mutationFn: createReservation,
    onSuccess: (reservation) => {
      setLastReservation({ orderNo: reservation.orderNo, bookerName: reservation.bookerName })
      navigate('/reservations/complete', { replace: true }) // 뒤로 가기로 이 화면에 돌아오지 않게
    },
    onError: (error) => {
      if (error instanceof ApiError && (error.code === 'SOLD_OUT' || error.code === 'SESSION_CLOSED')) {
        void queryClient.invalidateQueries({ queryKey: ['product', String(product.id)] }) // 최신 좌석으로 다시 그린다
      }
    },
  })

  const unitPrice = (price: ProductDetail['prices'][number]) =>
    product.sessionPriced && selected ? selected.adultPrice : price.amount

  const lines = product.prices
    .map((price) => ({ price, quantity: quantities[price.code] ?? 0 }))
    .filter((line) => line.quantity > 0)
  const totalPeople = lines.reduce((sum, line) => sum + line.quantity * line.price.personsPerUnit, 0)
  // 합계 금액은 보여주기만 한다. 서버에는 가격 종류 코드와 수량만 보낸다.
  const totalAmount = lines.reduce((sum, line) => sum + line.quantity * unitPrice(line.price), 0)
  const seats = selected?.availableSeats ?? 0

  const peopleError =
    totalPeople === 0
      ? '인원을 1명 이상 선택해 주세요.'
      : totalPeople > seats
        ? `남은 좌석(${seats}석)보다 많이 선택했습니다.`
        : null

  const phoneDigits = digitsOnly(bookerPhone)
  const nameError = bookerName.trim().length < 2 ? '이름을 입력해 주세요.' : null
  const phoneError = phoneDigits.length < 9 || phoneDigits.length > 11 ? '연락처를 정확히 입력해 주세요.' : null
  const showNameError = nameError && (touched.name || submitted)
  const showPhoneError = phoneError && (touched.phone || submitted)

  if (!selected) {
    return (
      <main className="page">
        <div className="col g16 state">
          <p>현재 예약 가능한 출발일이 없습니다.</p>
          <Link className="btn btn-secondary" to={`/products/${product.id}`}>
            상품 보기
          </Link>
        </div>
      </main>
    )
  }

  function changeQuantity(code: string, delta: number) {
    setQuantities((prev) => ({ ...prev, [code]: Math.max(0, Math.min(MAX_PER_PRICE, (prev[code] ?? 0) + delta)) }))
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (submit.isPending || peopleError) return
    setSubmitted(true)
    if (nameError || phoneError || !selected) return
    submit.mutate({
      productId: product.id,
      departureSessionId: selected.id,
      ...(carry.sessionId ? { recommendationSessionId: carry.sessionId } : {}),
      bookerName: bookerName.trim(),
      bookerPhone: phoneDigits,
      items: lines.map((line) => ({ priceCode: line.price.code, quantity: line.quantity })),
    })
  }

  const backQuery = buildCarryQuery({ sessionId: carry.sessionId, people: carry.people, date: carry.date })

  const errorMessage = submit.error
    ? submit.error instanceof ApiError
      ? submit.error.message
      : GENERIC_ERROR_MESSAGE
    : null

  return (
    <form className="page split" onSubmit={handleSubmit} noValidate>
      <div className="split-main">
        <Link className="back-link" to={`/products/${product.id}${backQuery}`}>
          ← 상품 상세로
        </Link>
        <h1 className="t24 o1">예약하기</h1>

        <div className="col g12 o3">
          <h2 className="t18">출발일</h2>
          <div className="col g8">
            {bookable.map((session) => {
              const on = selected.id === session.id
              return (
                <button
                  key={session.id}
                  type="button"
                  className={on ? 'sess sess-on' : 'sess'}
                  aria-pressed={on}
                  onClick={() => setPickedId(session.id)}
                >
                  <span className="row g8 m num">
                    {formatDateWithDow(session.departDate)}
                    {session.confirmed && <span className="tag tag-amber">출발 확정</span>}
                  </span>
                  <span className="t14 num">{session.availableSeats}석 남음</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="col g12 o4">
          <h2 className="t18">인원</h2>
          <div className="col g16">
            {sortByAgeDesc(product.prices).map((price) => (
              <div className="row between g12" key={price.code}>
                <div>
                  <div className="m">{price.label}</div>
                  <div className="t14 sub num">{formatWon(unitPrice(price))}</div>
                </div>
                <div className="stepper">
                  <button
                    type="button"
                    aria-label={`${price.label} 줄이기`}
                    disabled={(quantities[price.code] ?? 0) <= 0}
                    onClick={() => changeQuantity(price.code, -1)}
                  >
                    −
                  </button>
                  <CountInput
                    label={`${price.label} 인원`}
                    value={quantities[price.code] ?? 0}
                    min={0}
                    max={MAX_PER_PRICE}
                    onChange={(next) => setQuantities((prev) => ({ ...prev, [price.code]: next }))}
                  />
                  <button
                    type="button"
                    aria-label={`${price.label} 늘리기`}
                    disabled={(quantities[price.code] ?? 0) >= MAX_PER_PRICE}
                    onClick={() => changeQuantity(price.code, 1)}
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
          {peopleError && (
            <p className="field-error" role="alert">
              {peopleError}
            </p>
          )}
        </div>

        <div className="col g12 o5">
          <h2 className="t18">예약자 정보</h2>
          <div className="field">
            <label htmlFor="bookerName">이름</label>
            <input
              className="input"
              id="bookerName"
              type="text"
              placeholder="예: 홍길동"
              maxLength={50}
              autoComplete="off"
              value={bookerName}
              aria-invalid={showNameError ? true : undefined}
              onChange={(event) => setBookerName(event.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, name: true }))}
            />
            {showNameError && <span className="field-error">{nameError}</span>}
          </div>
          <div className="field">
            <label htmlFor="bookerPhone">연락처</label>
            <input
              className="input"
              id="bookerPhone"
              type="text"
              inputMode="tel"
              placeholder="예: 010-0000-0000"
              maxLength={13}
              autoComplete="off"
              value={bookerPhone}
              aria-invalid={showPhoneError ? true : undefined}
              onChange={(event) => setBookerPhone(formatPhoneInput(event.target.value))}
              onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
            />
            {showPhoneError && <span className="field-error">{phoneError}</span>}
          </div>
        </div>
      </div>

      <div className="split-aside">
        <div className="panel summary o2">
          <ProductImage url={product.imageUrl} />
          <div>
            <div className="b">{product.title}</div>
            <div className="t14 sub">{product.durationLabel}</div>
          </div>
        </div>

        <div className="col g8 rule o6">
          {lines.map((line) => (
            <div className="kv" key={line.price.code}>
              <span>{quantityText(line.price.label, line.quantity)}</span>
              <span className="num">{formatWon(line.quantity * unitPrice(line.price))}</span>
            </div>
          ))}
          <div className="row between total-row">
            <span className="b">합계</span>
            <span className="total num">{formatWon(totalAmount)}</span>
          </div>
        </div>

        <div className="col g8 o7">
          {errorMessage && (
            <p className="notice" role="alert">
              {errorMessage}
            </p>
          )}
          <button type="submit" className="btn btn-primary" disabled={peopleError !== null || submit.isPending}>
            {submit.isPending && <Spinner />}
            예약하기
          </button>
        </div>
      </div>
    </form>
  )
}
