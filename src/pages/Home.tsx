import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { wakeServer } from '../api/health'

// 꾸밈용 고정 예시. API를 부르지 않는다(docs/06 2.1절).
const SAMPLE_TICKETS = [
  { rank: 1, confirmed: false, from: '청량리', to: '가평', title: '잣향기 따라 힐링여행, 잣향기 푸른숲', date: '12월 19일 (토)', price: '59,000원', seats: '18석 남음' },
  { rank: 2, confirmed: true, from: '서울', to: '도라산', title: '도라산역, 평화를 다시 잇다', date: '12월 19일 (토)', price: '49,000원', seats: '45석 남음' },
  { rank: 3, confirmed: false, from: '분천', to: '철암', title: '백두대간협곡열차', external: true },
]

const STEPS = [
  { title: '여행 조건 입력', text: '날짜, 인원, 출발 지역을 알려주세요.' },
  { title: '취향 질문', text: '최대 10개. 답에 따라 다음 질문이 달라져요.' },
  { title: '추천과 예약', text: '딱 맞는 여행을 최대 3개 골라 드려요.' },
]

export function Home() {
  // 시작 화면이 열릴 때 잠든 서버를 미리 깨운다(docs/06 2.1절).
  useEffect(() => {
    wakeServer()
  }, [])

  return (
    <main className="page hero">
      <div className="hero-text">
        <div className="hero-head col g12">
          <h1 className="t-hero">
            몇 가지만 답하면
            <br />
            나에게 맞는 기차여행을 찾아드려요
          </h1>
          <p className="sub">추천받은 여행은 그 자리에서 예약까지 할 수 있어요.</p>
        </div>
        <Link className="btn btn-primary hero-cta" to="/start">
          추천 시작하기
        </Link>
        <ol className="steps">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <span className="step-n num">{index + 1}</span>
              <div>
                <div className="b">{step.title}</div>
                <div className="t14 sub">{step.text}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="board" aria-hidden="true">
        <div className="board-cap">추천 결과 예시</div>
        {SAMPLE_TICKETS.map((ticket) => (
          <div className="ticket" key={ticket.rank}>
            <div className="ticket-main">
              <div className="row g8">
                <span className="tag tag-navy">추천 {ticket.rank}</span>
                {ticket.confirmed && <span className="tag tag-amber">출발 확정</span>}
              </div>
              <div className="ticket-route">
                <span>{ticket.from}</span>
                <i></i>
                <span>{ticket.to}</span>
              </div>
              <div className="t14 sub">{ticket.title}</div>
            </div>
            <div className="ticket-stub">
              {ticket.external ? (
                <div className="t12 sub">코레일 사이트에서 예매</div>
              ) : (
                <>
                  <div className="t12 sub">{ticket.date}</div>
                  <div className="b num">{ticket.price}</div>
                  <div className="t12 num">{ticket.seats}</div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}
