import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import {
  getStatsProducts,
  getStatsQuestions,
  getStatsSummary,
  getStatsUsers,
  type StatsSummary,
  type StatsUsers,
  type StatsQuery,
} from '../api/adminStats'
import { getConditionsMeta } from '../api/meta'
import { ErrorBox } from '../components/ErrorBox'
import { Loading } from '../components/Loading'
import { presetPeriod, todayKst, type Period } from '../lib/statsPeriod'
import { conversionNote, formatTravelMonth, groupPeople, percent, sortTravelMonths, total } from '../lib/statsView'
import { PeriodPicker } from './PeriodPicker'
import { ColumnChart } from './charts/ColumnChart'
import { ConversionGauge } from './charts/ConversionGauge'
import { CurveChart } from './charts/CurveChart'
import { ShareBar } from './charts/ShareBar'
import { ShareDonut } from './charts/ShareDonut'
import { StageBars } from './charts/StageBars'

const EMPTY_TEXT = '아직 데이터가 없습니다'
/** 질문별 응답은 처음에 앞의 4개만 보여준다. */
const DEFAULT_QUESTION_COUNT = 4
/** 상품별 표는 한 쪽에 5개씩 보여준다. */
const PRODUCT_PAGE_SIZE = 5

export function AdminStats() {
  // 처음에는 전체 기간을 보여준다. 하루나 최근 며칠은 바로 선택 버튼이나 달력으로 고른다.
  const [today] = useState(() => todayKst())
  const [period, setPeriod] = useState<Period>(() => presetPeriod('all', today))
  const [includeDummy, setIncludeDummy] = useState(true)
  const params: StatsQuery = { from: period.from || undefined, to: period.to || undefined, includeDummy }
  const enabled = true

  const summary = useQuery({
    queryKey: ['admin', 'stats', 'summary', params],
    queryFn: () => getStatsSummary(params),
    enabled,
    placeholderData: keepPreviousData,
  })
  const users = useQuery({
    queryKey: ['admin', 'stats', 'users', params],
    queryFn: () => getStatsUsers(params),
    enabled,
    placeholderData: keepPreviousData,
  })

  return (
    <>
      <div className="row between g16" style={{ flexWrap: 'wrap' }}>
        <h1 className="t24">통계</h1>
        <div className="row g16" style={{ flexWrap: 'wrap' }}>
          <PeriodPicker period={period} today={today} onChange={setPeriod} />
          <label className="check">
            <input type="checkbox" checked={includeDummy} onChange={(event) => setIncludeDummy(event.target.checked)} />
            더미 포함
          </label>
        </div>
      </div>
      <p className="t12 sub" style={{ marginTop: -12 }}>
        기간은 추천을 시작한 날 기준입니다
      </p>

      <div className="agrid" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)' }}>
        <FunnelCard query={summary} />
        <div className="col g16">
          <GaugeCard query={summary} />
          <ExternalClicksCard query={summary} />
        </div>
      </div>
      <UserCard title="연령대" query={users} isEmpty={(data) => total(data.ageBand) === 0}>
        {(data) => (
          <>
            {/* "선택 안 함"은 순서가 있는 연령대가 아니므로 곡선에서 빼고 따로 적는다. */}
            <CurveChart
              label="연령대별 건수"
              items={data.ageBand
                .filter((item) => item.code !== 'NONE')
                .map((item) => ({ label: item.label, value: item.count }))}
            />
            {data.ageBand
              .filter((item) => item.code === 'NONE')
              .map((item) => (
                <p key={item.code} className="t14 sub num">
                  {item.label} {item.count.toLocaleString('ko-KR')}건
                </p>
              ))}
          </>
        )}
      </UserCard>
      <div className="agrid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <UserCard title="성별" query={users} isEmpty={(data) => total(data.gender) === 0}>
          {(data) => <ShareDonut label="성별 비율" totalLabel="합계" items={data.gender} />}
        </UserCard>
        <UserCard title="출발 지역" query={users} isEmpty={(data) => total(data.departRegion) === 0}>
          {(data) => <ShareDonut label="출발 지역 비율" totalLabel="합계" items={data.departRegion} />}
        </UserCard>
        <UserCard title="인원" query={users} isEmpty={(data) => total(data.people) === 0}>
          {(data) => (
            <ColumnChart
              label="인원별 건수"
              items={groupPeople(data.people).map((item) => ({ label: item.label, value: item.count }))}
            />
          )}
        </UserCard>
      </div>
      <UserCard title="희망 여행 월" query={users} isEmpty={(data) => total(data.travelMonth) === 0}>
        {(data) => (
          <ShareBar
            label="희망 여행 월 비율"
            items={sortTravelMonths(data.travelMonth).map((item) => ({
              label: formatTravelMonth(item.month),
              count: item.count,
            }))}
          />
        )}
      </UserCard>
      <QuestionCards params={params} enabled={enabled} />
      <ProductsCard params={params} enabled={enabled} />
    </>
  )
}

/** 불러오는 중, 오류를 한곳에서 다룬다. 데이터가 오면 children 을 보여준다. */
function QueryBody<T>({ query, children }: { query: UseQueryResult<T>; children: (data: T) => ReactNode }) {
  if (query.isPending) return <Loading label="불러오는 중입니다" />
  if (query.isError && !query.data) return <ErrorBox error={query.error} onRetry={() => void query.refetch()} />
  if (query.data === undefined) return null
  return <>{children(query.data)}</>
}

function Empty() {
  return <p className="sub t14">{EMPTY_TEXT}</p>
}

function FunnelCard({ query }: { query: UseQueryResult<StatsSummary> }) {
  return (
    <section className="acard col g20" aria-label="단계별 현황">
      <div className="row between g12" style={{ alignItems: 'baseline' }}>
        <h2 className="ah2">단계별 현황</h2>
        <span className="t12 sub">추천 시작부터 결제까지</span>
      </div>
      {/* 옆 열이 더 높아 카드가 늘어나도 막대가 위쪽에 몰리지 않게 가운데에 둔다. */}
      <div className="fill-center">
        <QueryBody query={query}>
          {(data) =>
            data.started === 0 ? (
              <Empty />
            ) : (
              <StageBars
                label={`단계별 현황: 추천 시작 ${data.started}, 추천 완료 ${data.completed}, 예약 ${data.reserved}, 결제 ${data.paid}`}
                stages={[
                  { label: '추천 시작', value: data.started },
                  { label: '추천 완료', value: data.completed, note: conversionNote(data.completed, data.started, '시작') },
                  { label: '예약', value: data.reserved, note: conversionNote(data.reserved, data.completed, '완료') },
                  { label: '결제', value: data.paid, note: conversionNote(data.paid, data.reserved, '예약'), highlight: true },
                ]}
              />
            )
          }
        </QueryBody>
      </div>
    </section>
  )
}

function GaugeCard({ query }: { query: UseQueryResult<StatsSummary> }) {
  return (
    <section className="acard col g8" aria-label="전체 전환율">
      <h2 className="ah2">전체 전환율</h2>
      <QueryBody query={query}>
        {(data) =>
          data.started === 0 ? (
            <Empty />
          ) : (
          <>
            <ConversionGauge
              value={percent(data.paid, data.started)}
              label={`전체 전환율: 추천을 시작한 ${data.started}명 중 ${data.paid}명이 결제`}
            />
            <p className="t12 sub num" style={{ textAlign: 'center' }}>
              추천을 시작한 {data.started.toLocaleString('ko-KR')}명 중 {data.paid.toLocaleString('ko-KR')}명이 결제
            </p>
          </>
          )
        }
      </QueryBody>
    </section>
  )
}

function ExternalClicksCard({ query }: { query: UseQueryResult<StatsSummary> }) {
  return (
    <section className="acard col g4" aria-label="코레일 사이트 이동">
      <div className="sub">코레일 사이트 이동</div>
      <QueryBody query={query}>{(data) => <div className="fig num">{data.externalClicks.toLocaleString('ko-KR')}</div>}</QueryBody>
      <div className="t12 sub">링크 연결 상품을 누른 횟수</div>
    </section>
  )
}

interface UserCardProps {
  title: string
  query: UseQueryResult<StatsUsers>
  isEmpty: (data: StatsUsers) => boolean
  children: (data: StatsUsers) => ReactNode
}

function UserCard({ title, query, isEmpty, children }: UserCardProps) {
  return (
    <section className="acard col g16" aria-label={title}>
      <h2 className="ah2">{title}</h2>
      <QueryBody query={query}>{(data) => (isEmpty(data) ? <Empty /> : children(data))}</QueryBody>
    </section>
  )
}

function topOption(options: { label: string; count: number; ratio: number }[]): string {
  const top = options.reduce((best, option) => (option.count > best.count ? option : best), options[0])
  return `${top.label} ${Math.round(top.ratio * 100)}%`
}

function QuestionCards({ params, enabled }: { params: StatsQuery; enabled: boolean }) {
  const query = useQuery({
    queryKey: ['admin', 'stats', 'questions', params],
    queryFn: () => getStatsQuestions(params),
    enabled,
    placeholderData: keepPreviousData,
  })

  // null 이면 아직 고르지 않은 상태라 앞의 4개를 보여준다. 고른 뒤에는 개수 제한 없이 켜고 끈다.
  const [picked, setPicked] = useState<string[] | null>(null)

  return (
    <QueryBody query={query}>
      {(questions) => {
        if (questions.length === 0) {
          return (
            <section className="acard col g16" aria-label="질문별 응답">
              <h2 className="ah2">질문별 응답</h2>
              <Empty />
            </section>
          )
        }
        const existing = new Set(questions.map((question) => question.questionCode))
        const shown = (picked ?? questions.slice(0, DEFAULT_QUESTION_COUNT).map((question) => question.questionCode)).filter(
          (code) => existing.has(code),
        )
        const cards = questions.filter((question) => shown.includes(question.questionCode))
        const toggle = (code: string) => setPicked(shown.includes(code) ? shown.filter((item) => item !== code) : [...shown, code])

        return (
          <>
            <section className="acard col g12" aria-label="질문별 응답">
              <div className="row between g12" style={{ alignItems: 'baseline' }}>
                <h2 className="ah2">질문별 응답</h2>
                <span className="t12 sub num">
                  보고 싶은 질문을 골라 주세요 · {questions.length}개 중 {cards.length}개 표시
                </span>
              </div>
              <div className="chip-row" role="group" aria-label="질문 선택">
                {questions.map((question) => {
                  const on = shown.includes(question.questionCode)
                  return (
                    <button
                      key={question.questionCode}
                      type="button"
                      className="chip chip-q"
                      aria-pressed={on}
                      title={question.text}
                      onClick={() => toggle(question.questionCode)}
                    >
                      {on ? '✓ ' : ''}
                      {question.text}
                    </button>
                  )
                })}
              </div>
            </section>
            {cards.length === 0 ? (
              <section className="acard" aria-label="질문별 응답 안내">
                <p className="sub t14">위에서 질문을 골라 주세요.</p>
              </section>
            ) : (
              <div className="agrid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                {cards.map((question) => (
                  <section className="acard col g16" key={question.questionCode} aria-label={question.text}>
                    <div className="row between g12" style={{ alignItems: 'baseline' }}>
                      <h2 className="ah2">{question.text}</h2>
                      <span className="t12 sub num">이 질문을 받은 {question.askedCount.toLocaleString('ko-KR')}명 기준</span>
                    </div>
                    {question.askedCount === 0 ? (
                      <Empty />
                    ) : (
                      <>
                        <p className="t14">
                          가장 많은 답은 <span className="m">{topOption(question.options)}</span>
                        </p>
                        <ShareBar
                          label={`${question.text} 응답 비율`}
                          items={question.options.map((option) => ({ label: option.label, count: option.count }))}
                        />
                      </>
                    )}
                  </section>
                ))}
              </div>
            )}
          </>
        )
      }}
    </QueryBody>
  )
}

function ProductsCard({ params, enabled }: { params: StatsQuery; enabled: boolean }) {
  const [ageBand, setAgeBand] = useState('')
  const [gender, setGender] = useState('')
  const [page, setPage] = useState(0)
  const meta = useQuery({ queryKey: ['meta', 'conditions'], queryFn: getConditionsMeta })
  const query = useQuery({
    queryKey: ['admin', 'stats', 'products', params, ageBand, gender],
    queryFn: () => getStatsProducts({ ...params, ageBand: ageBand || undefined, gender: gender || undefined }),
    enabled,
    placeholderData: keepPreviousData,
  })

  return (
    <section className="acard" style={{ padding: 0 }} aria-label="상품별">
      <div className="row between g16" style={{ padding: '16px 16px 8px' }}>
        <h2 className="ah2">상품별</h2>
        <div className="row g8">
          <select
            className="input"
            style={{ minWidth: 120, width: 'auto' }}
            aria-label="연령대"
            value={ageBand}
            onChange={(event) => {
              setAgeBand(event.target.value)
              setPage(0)
            }}
          >
            <option value="">연령대 전체</option>
            {meta.data?.ageBands.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
          <select
            className="input"
            style={{ minWidth: 120, width: 'auto' }}
            aria-label="성별"
            value={gender}
            onChange={(event) => {
              setGender(event.target.value)
              setPage(0)
            }}
          >
            <option value="">성별 전체</option>
            {meta.data?.genders.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div style={{ padding: query.data && query.data.length > 0 ? 0 : '0 16px 16px' }}>
        <QueryBody query={query}>
          {(products) => {
            if (products.length === 0) return <Empty />
            // 기간이나 필터가 바뀌어 쪽이 줄어들면 마지막 쪽으로 맞춘다.
            const pageCount = Math.ceil(products.length / PRODUCT_PAGE_SIZE)
            const current = Math.min(page, pageCount - 1)
            const start = current * PRODUCT_PAGE_SIZE
            const visible = products.slice(start, start + PRODUCT_PAGE_SIZE)
            return (
              <>
              <table className="tbl">
                <thead>
                  <tr>
                    <th>상품명</th>
                    <th className="r">추천 횟수</th>
                    <th className="r">예약 수</th>
                    <th className="r">결제 수</th>
                    <th className="r">코레일 이동</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((product) => (
                    <tr key={product.productId}>
                      <td>{product.title}</td>
                      <td className="r num m">{product.recommendedCount}</td>
                      <td className="r num">{product.reservedCount}</td>
                      <td className="r num">{product.paidCount}</td>
                      <td className="r num">{product.externalClickCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="row between g12 pg pg-bar">
                <span className="t12 sub num">
                  {start + 1}–{start + visible.length} / 총 {products.length}개 · 추천 많은 순
                </span>
                {pageCount > 1 && (
                  <nav className="row g8" aria-label="상품 쪽 이동">
                    <button type="button" className="chip" aria-label="이전 쪽" disabled={current === 0} onClick={() => setPage(current - 1)}>
                      ‹
                    </button>
                    {Array.from({ length: pageCount }, (_, index) => (
                      <button
                        key={index}
                        type="button"
                        className="chip"
                        aria-pressed={index === current}
                        aria-label={`${index + 1}쪽`}
                        onClick={() => setPage(index)}
                      >
                        {index + 1}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="chip"
                      aria-label="다음 쪽"
                      disabled={current === pageCount - 1}
                      onClick={() => setPage(current + 1)}
                    >
                      ›
                    </button>
                  </nav>
                )}
              </div>
              </>
            )
          }}
        </QueryBody>
      </div>
    </section>
  )
}
