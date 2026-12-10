// 개발용 가짜 서버. 실제 서버가 준비되기 전까지 docs/05-api.md 의 응답 예시를 돌려준다.
// 실행: npm run mock  (http://localhost:8080)
// 진짜 서버가 준비되면 이 파일은 지운다.
import { createServer } from 'node:http'

const PORT = 8080
const ORIGIN = process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173'

// 환경변수 MOCK_NO_DATES=1 이면 예약 가능한 회차가 없는 상황(dateRange: null)을 흉내 낸다.
const conditions = {
  dateRange: process.env.MOCK_NO_DATES ? null : { min: '2026-12-11', max: '2027-01-22' },
  maxPeople: 20,
  departRegions: [
    { code: 'CAPITAL', label: '수도권' },
    { code: 'GYEONGSANG', label: '부산·경상' },
    { code: 'OTHER', label: '그 외' },
  ],
  ageBands: [
    { code: 'U19', label: '10대 이하' }, { code: 'A20', label: '20대' },
    { code: 'A30', label: '30대' }, { code: 'A40', label: '40대' },
    { code: 'A50', label: '50대' }, { code: 'A60', label: '60대' },
    { code: 'O70', label: '70대 이상' },
  ],
  genders: [
    { code: 'MALE', label: '남' }, { code: 'FEMALE', label: '여' },
    { code: 'NONE', label: '선택 안 함' },
  ],
}

const SESSION_ID = '6f1c2a5e-8d1b-4a7e-9a55-2f0c1b3d4e5f'

// 질문 5개와 답할 때마다 내려주는 진행도 (docs/03 6절의 계산 예시 표와 같은 값: 20, 25, 45, 44, 64)
const QUESTIONS = [
  { id: 2, code: 'Q02', text: '어떤 풍경이 보고 싶으세요?', options: ['바다와 섬', '산과 숲', '마을과 도시', '상관없어요'] },
  { id: 4, code: 'Q04', text: '누구와 떠나시나요?', options: ['아이와 함께', '부모님과', '연인이나 친구와', '혼자', '상관없어요'] },
  { id: 5, code: 'Q05', text: '먹거리는 얼마나 중요하세요?', options: ['맛집과 특산물이 꼭 있어야 해요', '있으면 좋아요', '상관없어요'] },
  { id: 6, code: 'Q06', text: '얼마나 걸어도 괜찮으세요?', options: ['많이 걸어도 좋아요', '편하게 다니고 싶어요', '상관없어요'] },
  { id: 7, code: 'Q07', text: '예산은 1인당 어느 정도 생각하세요?', options: ['5만 원 이하', '5만~10만 원', '10만 원 이상', '상관없어요'] },
]
const PROGRESS = [0, 20, 25, 45, 44, 64]

const toQuestion = (q) => ({
  id: q.id,
  code: q.code,
  text: q.text,
  options: q.options.map((label, i) => ({ id: q.id * 10 + i, label })),
})

// 세션 하나만 기억한다. 서버를 다시 켜면 사라져 404 상황도 시험할 수 있다.
let session = null // { asked, mode: 'normal' | 'full' | 'empty' }

function stepOf(sess) {
  const done = sess.mode !== 'normal' || sess.asked >= QUESTIONS.length
  return {
    sessionId: SESSION_ID,
    status: done ? 'COMPLETED' : 'IN_PROGRESS',
    askedCount: sess.asked,
    maxQuestions: 10,
    progress: PROGRESS[Math.min(sess.asked, PROGRESS.length - 1)],
    question: done ? null : toQuestion(QUESTIONS[sess.asked]),
  }
}

const svg = encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#9FB3CC"/><path d="M0 280 L160 150 L280 230 L420 110 L640 290 L640 360 L0 360Z" fill="#5C7A9F"/></svg>',
)
const RESULT_ITEMS = [
  {
    rank: 1, productId: 12, title: '잣향기 따라 힐링여행 잣향기 푸른숲', imageUrl: 'data:image/svg+xml,' + svg,
    comment: '가평 잣나무 숲을 걷고 떡 만들기 체험까지 하는 당일 여행이에요.', durationLabel: '당일', minPrice: 59000,
    bookingType: 'INTERNAL', externalUrl: null,
    nearestSession: { id: 301, departDate: '2026-12-19', availableSeats: 18, confirmed: false },
  },
  {
    rank: 2, productId: 15, title: '도라산역, 평화를 다시 잇다', imageUrl: null,
    comment: '도라산역과 캠프그리브스를 하루에 둘러보는 관광열차 여행이에요.', durationLabel: '당일', minPrice: 49000,
    bookingType: 'INTERNAL', externalUrl: null,
    nearestSession: { id: 311, departDate: '2026-12-19', availableSeats: 45, confirmed: true },
  },
  {
    rank: 3, productId: 90, title: '백두대간협곡열차', imageUrl: null,
    comment: '큰 창으로 백두대간 협곡을 천천히 감상하는 열차예요.', durationLabel: '당일', minPrice: null,
    bookingType: 'EXTERNAL_LINK', externalUrl: 'https://www.korail.com/tour/main', nearestSession: null,
  },
]

function send(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': ORIGIN,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
  })
  res.end(body === undefined ? undefined : JSON.stringify(body))
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = ''
    req.on('data', (chunk) => (data += chunk))
    req.on('end', () => {
      try { resolve(JSON.parse(data)) } catch { resolve(null) }
    })
  })
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, `http://localhost:${PORT}`)
  if (req.method === 'OPTIONS') return send(res, 204)

  if (req.method === 'GET' && pathname === '/api/health') return send(res, 200, { status: 'UP' })
  if (req.method === 'GET' && pathname === '/api/meta/conditions') return send(res, 200, conditions)

  if (req.method === 'POST' && pathname === '/api/recommendations') {
    const body = await readBody(req)
    const range = conditions.dateRange
    const valid =
      body &&
      Number.isInteger(body.people) && body.people >= 1 && body.people <= 20 &&
      conditions.departRegions.some((r) => r.code === body.departRegion) &&
      conditions.ageBands.some((a) => a.code === body.ageBand) &&
      conditions.genders.some((g) => g.code === body.gender) &&
      (body.travelDate === null || (range && body.travelDate >= range.min && body.travelDate <= range.max))
    if (!valid) return send(res, 400, { code: 'VALIDATION', message: '입력값을 다시 확인해 주세요.' })
    // 시험용: 인원 20명 = 질문 없이 바로 결과(3개), 19명 = 질문 없이 바로 결과(0개)
    const mode = body.people === 20 ? 'full' : body.people === 19 ? 'empty' : 'normal'
    session = { asked: 0, mode }
    return send(res, 201, stepOf(session))
  }

  const m = pathname.match(new RegExp('^/api/recommendations/([^/]+)(/answers|/result)?$'))
  if (m) {
    if (!session || m[1] !== SESSION_ID) return send(res, 404, { code: 'NOT_FOUND', message: '추천 세션을 찾을 수 없습니다.' })
    const done = stepOf(session).status === 'COMPLETED'

    if (req.method === 'GET' && !m[2]) return send(res, 200, stepOf(session))

    if (req.method === 'POST' && m[2] === '/answers') {
      if (done) return send(res, 409, { code: 'SESSION_COMPLETED', message: '이미 끝난 추천입니다.' })
      const body = await readBody(req)
      const q = QUESTIONS[session.asked]
      if (!body || body.questionId !== q.id) return send(res, 400, { code: 'VALIDATION', message: '지금 답해야 할 질문이 아닙니다.' })
      if (!toQuestion(q).options.some((o) => o.id === body.optionId)) return send(res, 400, { code: 'VALIDATION', message: '선택지가 질문과 맞지 않습니다.' })
      await new Promise((r) => setTimeout(r, 400)) // 응답 대기 중 버튼 비활성화를 눈으로 볼 수 있게
      session.asked += 1
      return send(res, 200, stepOf(session))
    }

    if (req.method === 'GET' && m[2] === '/result') {
      if (!done) return send(res, 409, { code: 'SESSION_IN_PROGRESS', message: '아직 질문이 남아 있습니다.' })
      const items = session.mode === 'empty' ? [] : RESULT_ITEMS
      return send(res, 200, { sessionId: SESSION_ID, conditions: { travelDate: '2026-12-19', people: 2 }, items })
    }
  }

  if (req.method === 'POST' && new RegExp('^/api/products/[0-9]+/external-click$').test(pathname)) {
    console.log('external-click', pathname)
    return send(res, 204)
  }

  send(res, 404, { code: 'NOT_FOUND', message: '대상을 찾을 수 없습니다.' })
}).listen(PORT, () => console.log(`mock server: http://localhost:${PORT} (allow ${ORIGIN})`))
