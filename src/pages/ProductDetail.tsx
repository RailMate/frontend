import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { getProduct, type ProductDetail as Product } from '../api/products'
import { ErrorBox } from '../components/ErrorBox'
import { ExternalLinkButton } from '../components/ExternalLinkButton'
import { Loading } from '../components/Loading'
import { ProductImage } from '../components/ProductImage'
import { buildCarryQuery, readCarryQuery } from '../lib/carryQuery'
import { formatDateWithDow } from '../lib/date'
import { formatWon } from '../lib/money'
import { sortByAgeDesc } from '../lib/prices'
import { pickDefaultSession } from '../lib/pickSession'

const TRAIN_LABELS: Record<string, string> = { KTX: 'KTX', TOUR: '관광열차', REGULAR: '일반열차' }

/** "#가평#잣향기푸른숲" → ["#가평", "#잣향기푸른숲"] */
function splitHashtags(hashtags: string | null | undefined): string[] {
  return (hashtags ?? '')
    .split('#')
    .map((tag) => tag.trim())
    .filter(Boolean)
    .map((tag) => `#${tag}`)
}

/** 상품 상세 (/products/:productId). docs/06 2.5절 */
export function ProductDetail() {
  const { productId = '' } = useParams()
  const product = useQuery({ queryKey: ['product', productId], queryFn: () => getProduct(productId) })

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

  return <ProductView key={product.data.id} product={product.data} />
}

function ProductView({ product }: { product: Product }) {
  const [search] = useSearchParams()
  const carry = readCarryQuery(search)
  const external = product.bookingType === 'EXTERNAL_LINK'

  const defaultSession = pickDefaultSession(product.sessions, { date: carry.date })
  const [pickedId, setPickedId] = useState<number | null>(null)
  const selected = product.sessions.find((s) => s.id === pickedId && s.bookable) ?? defaultSession

  const hashtags = splitHashtags(product.hashtags)
  const trainLabel = TRAIN_LABELS[product.trainType]

  const reserveTo = `/products/${product.id}/reserve${buildCarryQuery({
    sessionId: carry.sessionId,
    people: carry.people,
    date: carry.date,
    departureSessionId: selected?.id,
  })}`

  return (
    <main className="page split">
      <div className="split-main">
        {carry.sessionId && (
          <Link className="back-link" to={`/result/${carry.sessionId}`}>
            ← 추천 결과로
          </Link>
        )}
        <ProductImage url={product.imageUrl} className="pic-hero o1" />
        <div className="col g8 o2">
          <h1 className="t24">{product.title}</h1>
          {hashtags.length > 0 && <div className="t14 sub">{hashtags.join(' ')}</div>}
          <div className="row g8">
            <span className="tag tag-plain">{product.durationLabel}</span>
            {trainLabel && <span className="tag tag-plain">{trainLabel}</span>}
          </div>
        </div>
        {product.itinerary && (
          <div className="col g12 o5">
            <h2 className="t18">일정</h2>
            <div className="panel prewrap">{product.itinerary}</div>
          </div>
        )}
        {product.included && (
          <div className="col g12 o6">
            <h2 className="t18">포함 사항</h2>
            <div className="prewrap">{product.included}</div>
          </div>
        )}
      </div>

      <div className="split-aside">
        {external ? (
          <div className="col g12 o3">
            <p className="t14 sub">
              코레일 사이트에서 예매하는 열차입니다. 가격과 출발일은 코레일 사이트에서 확인해 주세요.
            </p>
            {product.externalUrl && (
              <ExternalLinkButton productId={product.id} url={product.externalUrl} sessionId={carry.sessionId} />
            )}
          </div>
        ) : (
          <>
            <div className="col g12 o3">
              <h2 className="t18">가격</h2>
              <div className="col g8">
                {sortByAgeDesc(product.prices).map((price) => (
                  <div className="kv" key={price.code}>
                    <span>{price.label}</span>
                    <span className="num">
                      {formatWon(product.sessionPriced && selected ? selected.adultPrice : price.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="col g12 o4">
              <h2 className="t18">출발일</h2>
              <div className="col g8">
                {product.sessions.map((session) => {
                  const on = selected?.id === session.id
                  return (
                    <button
                      key={session.id}
                      type="button"
                      className={`sess${on ? ' sess-on' : ''}${session.bookable ? '' : ' sess-off'}`}
                      aria-pressed={on}
                      disabled={!session.bookable}
                      onClick={() => setPickedId(session.id)}
                    >
                      <span className="row g8 m num">
                        {formatDateWithDow(session.departDate)}
                        {session.confirmed && <span className="tag tag-amber">출발 확정</span>}
                      </span>
                      {session.bookable ? (
                        <span className="t14 num">{session.availableSeats}석 남음</span>
                      ) : (
                        <span className="t14 sess-full">마감</span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {selected ? (
              <Link className="btn btn-primary btn-bottom o7" to={reserveTo}>
                예약하기
              </Link>
            ) : (
              <div className="col g8 o7">
                <button type="button" className="btn btn-primary" disabled>
                  예약하기
                </button>
                <p className="t14 sub">현재 예약 가능한 출발일이 없습니다.</p>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}
