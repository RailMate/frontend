import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { recordExternalClick } from '../api/products'
import { ApiError } from '../api/client'
import { getRecommendationResult, type ResultItem } from '../api/recommendations'
import { ErrorBox } from '../components/ErrorBox'
import { Loading } from '../components/Loading'
import { buildCarryQuery } from '../lib/carryQuery'
import { formatDateWithDow } from '../lib/date'
import { formatWon } from '../lib/money'

/** 추천 결과 (/result/:sessionId). docs/06 2.4절 */
export function Result() {
  const { sessionId = '' } = useParams()
  const result = useQuery({
    queryKey: ['recommendation', sessionId, 'result'],
    queryFn: () => getRecommendationResult(sessionId),
    staleTime: Infinity, // 같은 세션의 결과는 바뀌지 않는다(docs/05 3.4절)
  })

  if (result.isPending) {
    return (
      <main className="page g24">
        <Loading label="추천 결과를 불러오는 중입니다" />
      </main>
    )
  }

  if (result.isError) {
    const error = result.error
    if (error instanceof ApiError && error.code === 'SESSION_IN_PROGRESS') {
      return (
        <main className="page g24">
          <div className="col g16 state">
            <p>아직 질문이 남아 있습니다.</p>
            <Link className="btn btn-primary" to="/start">
              처음부터 다시
            </Link>
          </div>
        </main>
      )
    }
    return (
      <main className="page g24">
        <ErrorBox error={error} onRetry={() => void result.refetch()} />
        {error instanceof ApiError && !error.isTransient && (
          <Link className="btn btn-secondary again" to="/start">
            다시 추천받기
          </Link>
        )}
      </main>
    )
  }

  const { conditions, items } = result.data
  const basis = conditions.travelDate
    ? `${conditions.people}명, ${formatDateWithDow(conditions.travelDate)} 전후 출발 기준으로 골랐어요.`
    : `${conditions.people}명 기준으로 골랐어요.`

  if (items.length === 0) {
    return (
      <main className="page g24">
        <div className="col g16 state">
          <p>조건에 맞는 상품을 찾지 못했어요. 날짜나 인원을 바꿔 다시 시도해 보세요.</p>
          <Link className="btn btn-primary" to="/start">
            다시 추천받기
          </Link>
        </div>
      </main>
    )
  }

  const carry = buildCarryQuery({
    sessionId: result.data.sessionId,
    people: conditions.people,
    date: conditions.travelDate,
  })

  return (
    <main className="page g24">
      <div className="col g8">
        <h1 className="t24">이런 여행은 어떠세요?</h1>
        <p className="t14 sub num">{basis}</p>
      </div>
      <div className="cards">
        {items.map((item) => (
          <ResultCard key={item.productId} item={item} carry={carry} sessionId={result.data.sessionId} />
        ))}
      </div>
      <Link className="btn btn-secondary again" to="/start">
        다시 추천받기
      </Link>
    </main>
  )
}

function ProductImage({ url }: { url: string | null }) {
  const [failed, setFailed] = useState(false)
  if (!url || failed) {
    return <div className="pic">이미지 준비 중</div>
  }
  return (
    <div className="pic">
      <img src={url} alt="" loading="lazy" onError={() => setFailed(true)} />
    </div>
  )
}

function ResultCard({ item, carry, sessionId }: { item: ResultItem; carry: string; sessionId: string }) {
  const session = item.nearestSession
  const external = item.bookingType === 'EXTERNAL_LINK'

  return (
    <article className="card rcard">
      <ProductImage url={item.imageUrl} />
      <div className="rbody">
        <div className="row g8">
          <span className="tag tag-navy">추천 {item.rank}</span>
          {session?.confirmed && <span className="tag tag-amber">출발 확정</span>}
        </div>
        <h2 className="t18">{item.title}</h2>
        <p>{item.comment}</p>

        {external ? (
          <>
            <p className="t14 sub">
              코레일 사이트에서 예매하는 열차입니다. 가격과 출발일은 코레일 사이트에서 확인해 주세요.
            </p>
            {item.externalUrl && (
              <a
                className="btn btn-primary"
                href={item.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  // 이동 기록은 실패해도 이동을 막지 않는다.
                  recordExternalClick(item.productId, sessionId).catch(() => undefined)
                }}
              >
                코레일에서 예매하기
              </a>
            )}
          </>
        ) : (
          <>
            <div className="col g4 t14">
              <div className="kv">
                <span>여행 기간</span>
                <span>{item.durationLabel}</span>
              </div>
              <div className="kv">
                <span>가격</span>
                <span className="num b">{item.minPrice === null ? '가격 확인 필요' : `${formatWon(item.minPrice)}~`}</span>
              </div>
              <div className="kv">
                <span>가까운 출발일</span>
                <span className="num">
                  {session ? `${formatDateWithDow(session.departDate)}, ${session.availableSeats}석 남음` : '예약 가능한 출발일 없음'}
                </span>
              </div>
            </div>
            <div className="btn-pair">
              <Link className="btn btn-secondary" to={`/products/${item.productId}${carry}`}>
                자세히 보기
              </Link>
              <Link className="btn btn-primary" to={`/products/${item.productId}/reserve${carry}`}>
                예약하기
              </Link>
            </div>
          </>
        )}
      </div>
    </article>
  )
}
