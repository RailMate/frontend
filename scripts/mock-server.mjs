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
    { code: 'O70', label: '70대 이상' }, { code: 'NONE', label: '선택 안 함' },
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

// ---- 상품 상세 (docs/05 4.1절) ----
// 12: 연령별 가격 / 13: 가격표 없음(sessionPriced) / 14: 객실 인원별 숙박 / 16: 예약 가능한 회차 없음 / 90: 코레일 열차 / 그 외: 404
const PRODUCTS = {
  12: {
    id: 12, title: '잣향기 따라 힐링여행 잣향기 푸른숲', hashtags: '#가평#잣향기푸른숲#떡체험', imageUrl: 'data:image/svg+xml,' + svg,
    durationLabel: '당일', trainType: 'REGULAR',
    itinerary: '08:10 청량리역 출발\n10:00 가평역 도착, 연계 차량 이동\n10:30 잣향기 푸른숲 산책\n12:00 중식\n13:30 떡 만들기 체험\n17:30 가평역 출발, 청량리역 도착',
    included: '왕복 열차비, 연계 차량비, 입장료, 중식',
    bookingType: 'INTERNAL', externalUrl: null, saleUnit: 'PERSON', sessionPriced: false,
    prices: [
      { code: 'ADULT', label: '만 12세 이상', amount: 59000, personsPerUnit: 1 },
      { code: 'CHILD', label: '만 12세 미만', amount: 54000, personsPerUnit: 1 },
      { code: 'SENIOR', label: '만 65세 이상', amount: 56000, personsPerUnit: 1 },
    ],
    sessions: [
      { id: 300, departDate: '2026-12-12', adultPrice: 59000, base: 6, status: 'AVAILABLE', confirmed: true },
      { id: 301, departDate: '2026-12-19', adultPrice: 59000, base: 18, status: 'AVAILABLE', confirmed: false },
      { id: 302, departDate: '2026-12-26', adultPrice: 59000, base: 0, status: 'CLOSED', confirmed: false },
    ],
  },
  13: {
    id: 13, title: '도라산역, 평화를 다시 잇다 (가격표 없음)', hashtags: '#파주#도라산', imageUrl: null,
    durationLabel: '당일', trainType: 'TOUR', itinerary: '', included: '',
    bookingType: 'INTERNAL', externalUrl: null, saleUnit: 'PERSON', sessionPriced: true,
    prices: [{ code: 'ADULT', label: '성인', amount: 49000, personsPerUnit: 1 }],
    sessions: [
      { id: 311, departDate: '2026-12-19', adultPrice: 49000, base: 45, status: 'AVAILABLE', confirmed: true },
      { id: 312, departDate: '2027-01-09', adultPrice: 52000, base: 30, status: 'AVAILABLE', confirmed: false },
    ],
  },
  14: {
    id: 14, title: '겨울 바다 열차 1박 2일', hashtags: '#강릉#바다#1박2일', imageUrl: null,
    durationLabel: '1박 2일', trainType: 'KTX', itinerary: '1일차 강릉 도착, 해변 산책\n2일차 시장 구경 후 귀가', included: '왕복 KTX, 숙박 1박',
    bookingType: 'INTERNAL', externalUrl: null, saleUnit: 'ROOM', sessionPriced: false,
    prices: [
      { code: 'R1', label: '1인 1실', amount: 189000, personsPerUnit: 1 },
      { code: 'R2', label: '2인 1실', amount: 149000, personsPerUnit: 2 },
    ],
    sessions: [{ id: 321, departDate: '2026-12-20', adultPrice: 149000, base: 5, status: 'AVAILABLE', confirmed: false }],
  },
  16: {
    id: 16, title: '곧 마감되는 여행 (예약 가능 회차 없음)', hashtags: '', imageUrl: null,
    durationLabel: '당일', trainType: 'REGULAR', itinerary: '일정 준비 중', included: '',
    bookingType: 'INTERNAL', externalUrl: null, saleUnit: 'PERSON', sessionPriced: false,
    prices: [], sessions: [{ id: 331, departDate: '2026-12-26', adultPrice: 39000, base: 0, status: 'CLOSED', confirmed: false }],
  },
  90: {
    id: 90, title: '백두대간협곡열차', hashtags: '#분천#철암#협곡열차', imageUrl: null,
    durationLabel: '당일', trainType: 'TOUR', itinerary: '', included: '',
    bookingType: 'EXTERNAL_LINK', externalUrl: 'https://www.korail.com/tour/main', saleUnit: 'PERSON', sessionPriced: false,
    prices: [], sessions: [],
  },
}

// 회차별로 시제품에서 받은 예약 인원 (서버를 다시 켜면 초기화된다)
const reservedBySession = new Map()
const seatsLeft = (sess) => Math.max(0, sess.base - (reservedBySession.get(sess.id) ?? 0))

function productView(p) {
  return {
    ...p,
    sessions: p.sessions.map(({ base, ...sess }) => {
      const availableSeats = seatsLeft({ ...sess, base })
      return { ...sess, availableSeats, bookable: sess.status === 'AVAILABLE' && availableSeats > 0 }
    }),
  }
}

// ---- 예약 (docs/05 5절) ----
const reservations = new Map() // orderNo -> info
let confirmCalls = 0 // 승인 호출 횟수(이중 호출 확인용)
// 관리자 화면에만 내려가는 값(7.3절). 고객 응답에는 섞이지 않게 따로 둔다.
const adminMeta = new Map() // orderNo -> { id, isDummy, cancelledAt, recommendation, payments }
let nextId = 1
const tossPayment = (info) => ({ provider: 'TOSS', method: '카드', amount: info.totalAmount, status: 'DONE', approvedAt: info.paidAt })
const seed = (orderNo, name, status, extra = {}) => {
  const { isDummy = false, cancelledAt = null, recommendation = null, ...info } = extra
  reservations.set(orderNo, {
    orderNo, status, payable: status === 'RESERVED', productId: 12, productTitle: PRODUCTS[12].title, productImageUrl: null,
    departDate: '2026-12-19', durationLabel: '당일', bookerName: name, bookerPhone: '01012345678',
    items: [
      { label: '만 12세 이상', unitPrice: 59000, quantity: 2, amount: 118000 },
      { label: '만 12세 미만', unitPrice: 54000, quantity: 1, amount: 54000 },
    ],
    totalPeople: 3, totalAmount: 172000, reservedAt: '2026-12-09T15:30:00+09:00', paidAt: null, ...info,
  })
  const created = reservations.get(orderNo)
  adminMeta.set(orderNo, {
    id: nextId++, isDummy, cancelledAt: status === 'CANCELLED' ? cancelledAt ?? created.reservedAt : null, recommendation,
    payments: status === 'PAID' ? [tossPayment(created)] : [],
  })
}
// 시험용 예약: 조회 화면에서 상태별 모양을 볼 수 있다
seed('KN261209-PAID01', '김결제', 'PAID', { paidAt: '2026-12-09T15:32:10+09:00' })
seed('KN261209-CANC01', '박취소', 'CANCELLED')
seed('KN261209-OLD001', '이지난', 'RESERVED', { payable: false, departDate: '2026-12-01' })
seed('KN261209-WAIT01', '최대기', 'RESERVED')
// 목록·검색·쪽 넘기기 시험용 예약 46건(더미 6건 포함). 최신 예약이 먼저 보인다.
{
  const names = ['홍길동', '김영희', '이철수', '박민수', '최지은', '정다은', '강하늘', '조민재']
  const titles = [PRODUCTS[12].title, PRODUCTS[13].title, PRODUCTS[14].title]
  const statuses = ['RESERVED', 'PAID', 'PAID', 'CANCELLED']
  for (let i = 0; i < 46; i++) {
    const status = statuses[i % statuses.length]
    const at = new Date(Date.UTC(2026, 11, 9, 6, 30) - i * 5 * 3600_000).toISOString()
    const total = [59000, 118000, 172000, 98000][i % 4]
    seed(`KN2612${String(9 - Math.floor(i / 6)).padStart(2, '0')}-T${String(i).padStart(5, '0')}`, names[i % names.length], status, {
      productId: 12 + (i % 3), productTitle: titles[i % 3], departDate: ['2026-12-19', '2026-12-26', '2027-01-09'][i % 3],
      bookerPhone: `0101234${String(1000 + i)}`, totalPeople: 1 + (i % 4), totalAmount: total, reservedAt: at,
      paidAt: status === 'PAID' ? new Date(Date.parse(at) + 120_000).toISOString() : null, payable: status === 'RESERVED',
      isDummy: i % 8 === 7,
      recommendation: i % 3 === 0 ? { sessionId: SESSION_ID, ageBand: 'A30', gender: 'FEMALE', departRegion: 'CAPITAL' } : null,
    })
  }
}

function newOrderNo() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let tail = ''
  for (let i = 0; i < 6; i++) tail += chars[Math.floor(Math.random() * chars.length)]
  return 'KN261210-' + tail
}

const bad = (message) => ({ status: 400, body: { code: 'VALIDATION', message } })

function createReservation(body) {
  const product = body && PRODUCTS[body.productId]
  if (!product || product.bookingType !== 'INTERNAL') return bad('예약할 수 없는 상품입니다.')
  const sess = product.sessions.find((x) => x.id === body.departureSessionId)
  if (!sess) return bad('출발일을 확인해 주세요.')
  if (sess.status !== 'AVAILABLE') return { status: 409, body: { code: 'SESSION_CLOSED', message: '마감된 출발일입니다.' } }
  if (!Array.isArray(body.items) || body.items.length < 1) return bad('인원을 선택해 주세요.')
  const lines = []
  let people = 0
  for (const it of body.items) {
    const price = product.prices.find((x) => x.code === it.priceCode)
    if (!price || !Number.isInteger(it.quantity) || it.quantity < 1) return bad('가격 종류와 수량을 확인해 주세요.')
    const unit = product.sessionPriced ? sess.adultPrice : price.amount
    lines.push({ label: price.label, unitPrice: unit, quantity: it.quantity, amount: unit * it.quantity })
    people += it.quantity * price.personsPerUnit
  }
  if (people < 1) return bad('인원을 1명 이상 선택해 주세요.')
  const name = typeof body.bookerName === 'string' ? body.bookerName.trim() : ''
  if (name.length < 2 || name.length > 50) return bad('예약자 이름은 2자 이상 50자 이하로 입력해 주세요.')
  const phone = typeof body.bookerPhone === 'string' ? body.bookerPhone.replace(/\D/g, '') : ''
  if (phone.length < 9 || phone.length > 11) return bad('연락처를 정확히 입력해 주세요.')
  if (people > seatsLeft(sess)) return { status: 409, body: { code: 'SOLD_OUT', message: '남은 좌석이 부족합니다.' } }
  reservedBySession.set(sess.id, (reservedBySession.get(sess.id) ?? 0) + people)
  const orderNo = newOrderNo()
  seed(orderNo, name, 'RESERVED', {
    productId: product.id, productTitle: product.title, departDate: sess.departDate, durationLabel: product.durationLabel,
    bookerPhone: phone, items: lines, totalPeople: people, totalAmount: lines.reduce((a, l) => a + l.amount, 0),
    reservedAt: new Date().toISOString(),
  })
  return { status: 201, body: reservations.get(orderNo) }
}

const ADMIN_PASSWORD = process.env.MOCK_ADMIN_PASSWORD ?? 'admin1234'
let tokenEpoch = 1

// ---- 통계 (docs/05 7.5절) ----
// 숫자는 시연용 고정값이다. 더미 제외, 기간 지정, 연령대·성별 좁히기는 비율로 줄여서 화면이 달라지는지만 볼 수 있게 한다.
// 기간의 시작이 2027-01-01 이후이거나 끝이 2026-01-01 이전이면 데이터가 없는 상황을 흉내 낸다.
function statsScale(q) {
  const from = q.get('from') ?? ''
  const to = q.get('to') ?? ''
  if ((from && from >= '2027-01-01') || (to && to < '2026-01-01')) return 0
  return (q.get('includeDummy') === 'false' ? 0.8 : 1) * (from || to ? 0.5 : 1)
}

function statsFor(kind, q) {
  const k = statsScale(q)
  const n = (v) => Math.round(v * k)
  if (kind === 'summary') {
    return { started: n(320), completed: n(281), reserved: n(96), paid: n(61), externalClicks: n(22) }
  }
  if (kind === 'users') {
    const coded = (list, counts) => list.map((item, i) => ({ ...item, count: n(counts[i]) }))
    return {
      ageBand: coded(conditions.ageBands, [8, 54, 88, 71, 57, 31, 11, 14]),
      gender: coded(conditions.genders, [122, 150, 48]),
      departRegion: coded(conditions.departRegions, [240, 52, 28]),
      people: [1, 2, 3, 4, 5, 6, 7].map((value, i) => ({ value, count: n([48, 130, 52, 61, 20, 6, 3][i]) })),
      travelMonth: [{ month: '2026-12', count: n(190) }, { month: '2027-01', count: n(70) }, { month: 'UNDECIDED', count: n(60) }],
    }
  }
  if (kind === 'questions') {
    if (k === 0) return []
    const shape = [[120, 90, 30, 30], [52, 71, 88, 17, 20], [95, 120, 33], [60, 140, 40], [38, 75, 90, 45]]
    return QUESTIONS.map((question, i) => {
      const counts = shape[i].map(n)
      const asked = counts.reduce((a, b) => a + b, 0)
      return {
        questionCode: question.code, text: question.text, askedCount: asked,
        options: question.options.map((label, j) => ({ label, count: counts[j], ratio: asked ? counts[j] / asked : 0 })),
      }
    })
  }
  // products: 연령대·성별을 고르면 그만큼 좁혀진 것처럼 줄인다.
  const narrow = (q.get('ageBand') ? 0.4 : 1) * (q.get('gender') ? 0.5 : 1)
  const m = (v) => Math.round(v * k * narrow)
  if (k === 0) return []
  // 쪽 나누기를 볼 수 있게 상품을 12개로 늘려 둔다(추천 횟수 내림차순).
  const more = ['전주 한옥 미식여행', '강릉 바다열차 1박', '경주 야경 문화여행', '단양 만천하 스카이워크', '여수 밤바다 열차여행', '평창 대관령 눈꽃트레킹', '제주 올레 연계 여행', '남도 해양 순환여행', '정선 아리랑 협곡여행']
  return [
    { productId: 12, title: PRODUCTS[12].title, bookingType: 'INTERNAL', recommendedCount: m(74), reservedCount: m(21), paidCount: m(13), externalClickCount: 0 },
    { productId: 13, title: '도라산역, 평화를 다시 잇다', bookingType: 'INTERNAL', recommendedCount: m(61), reservedCount: m(18), paidCount: m(12), externalClickCount: 0 },
    { productId: 90, title: PRODUCTS[90].title, bookingType: 'EXTERNAL_LINK', recommendedCount: m(48), reservedCount: 0, paidCount: 0, externalClickCount: m(14) },
    ...more.map((title, i) => ({
      productId: 100 + i, title, bookingType: 'INTERNAL',
      recommendedCount: m(40 - i * 4), reservedCount: m(Math.max(2, 10 - i)), paidCount: m(Math.max(1, 6 - i)), externalClickCount: 0,
    })),
  ]
}

const kstDate = (iso) => new Date(Date.parse(iso) + 9 * 3600_000).toISOString().slice(0, 10)

function adminRow(info) {
  const meta = adminMeta.get(info.orderNo)
  return {
    id: meta.id, orderNo: info.orderNo, bookerName: info.bookerName, bookerPhone: info.bookerPhone, productTitle: info.productTitle,
    departDate: info.departDate, totalPeople: info.totalPeople, totalAmount: info.totalAmount, status: info.status,
    reservedAt: info.reservedAt, isDummy: meta.isDummy,
  }
}

function adminDetail(orderNo) {
  const meta = adminMeta.get(orderNo)
  return { ...reservations.get(orderNo), id: meta.id, isDummy: meta.isDummy, cancelledAt: meta.cancelledAt, recommendation: meta.recommendation, payments: meta.payments }
}

function listAdmin(q) {
  const keyword = (q.get('keyword') ?? '').trim().toLowerCase()
  const rows = [...reservations.values()]
    .filter((r) => {
      if (adminMeta.get(r.orderNo).isDummy && q.get('includeDummy') !== 'true') return false
      if (keyword && ![r.orderNo, r.bookerName, r.productTitle].some((v) => v.toLowerCase().includes(keyword))) return false
      if (q.get('status') && r.status !== q.get('status')) return false
      if (q.get('from') && kstDate(r.reservedAt) < q.get('from')) return false
      if (q.get('to') && kstDate(r.reservedAt) > q.get('to')) return false
      return true
    })
    .sort((a, b) => Date.parse(b.reservedAt) - Date.parse(a.reservedAt))
  const page = Math.max(0, Number(q.get('page') ?? 0) || 0)
  const size = Math.min(100, Math.max(1, Number(q.get('size') ?? 20) || 20))
  return { content: rows.slice(page * size, (page + 1) * size).map(adminRow), page, size, totalElements: rows.length }
}

function send(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': ORIGIN,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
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

  const m = pathname.match(new RegExp('^/api/recommendations/([^/]+)(/answers/last|/answers|/result)?$'))
  if (m) {
    if (!session || m[1] !== SESSION_ID) return send(res, 404, { code: 'NOT_FOUND', message: '추천 세션을 찾을 수 없습니다.' })
    const done = stepOf(session).status === 'COMPLETED'

    if (req.method === 'GET' && !m[2]) return send(res, 200, stepOf(session))

    if (req.method === 'DELETE' && m[2] === '/answers/last') {
      if (done) return send(res, 409, { code: 'SESSION_COMPLETED', message: '이미 끝난 추천입니다.' })
      if (session.asked === 0) return send(res, 409, { code: 'NO_ANSWER', message: '되돌릴 답이 없습니다.' })
      await new Promise((r) => setTimeout(r, 400))
      session.asked -= 1
      return send(res, 200, stepOf(session))
    }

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

  const pm = pathname.match(new RegExp('^/api/products/([0-9]+)$'))
  if (req.method === 'GET' && pm) {
    const p = PRODUCTS[Number(pm[1])]
    if (!p) return send(res, 404, { code: 'NOT_FOUND', message: '판매가 종료된 상품입니다.' })
    return send(res, 200, productView(p))
  }

  if (req.method === 'POST' && pathname === '/api/reservations') {
    const result = createReservation(await readBody(req))
    return send(res, result.status, result.body)
  }

  if (req.method === 'POST' && pathname === '/api/reservations/lookup') {
    const body = (await readBody(req)) ?? {}
    const found = reservations.get(String(body.orderNo ?? '').trim().toUpperCase())
    if (!found || adminMeta.get(found.orderNo).isDummy || found.bookerName !== String(body.bookerName ?? '').trim()) {
      return send(res, 404, { code: 'NOT_FOUND', message: '예약 정보를 찾을 수 없습니다. 주문번호와 이름을 확인해 주세요.' })
    }
    return send(res, 200, found)
  }

  if (req.method === 'POST' && pathname === '/api/payments/confirm') {
    const body = (await readBody(req)) ?? {}
    const found = reservations.get(String(body.orderId ?? ''))
    if (!found) return send(res, 404, { code: 'NOT_FOUND', message: '예약 정보를 찾을 수 없습니다.' })
    confirmCalls += 1
    if (found.status === 'PAID') return send(res, 200, found)
    if (found.status === 'CANCELLED') return send(res, 409, { code: 'RESERVATION_CANCELLED', message: '취소된 예약입니다.' })
    if (body.amount !== found.totalAmount) {
      return send(res, 400, { code: 'AMOUNT_MISMATCH', message: '결제 금액이 예약 금액과 다릅니다.' })
    }
    // 시험용: paymentKey 가 fail 로 시작하면 토스가 승인을 거절한 것처럼 응답한다.
    if (String(body.paymentKey ?? '').startsWith('fail')) {
      return send(res, 402, { code: 'PAYMENT_FAILED', message: '카드 한도를 초과했습니다.' })
    }
    await new Promise((resolve) => setTimeout(resolve, 600))
    found.status = 'PAID'
    found.payable = false
    found.paidAt = new Date().toISOString()
    adminMeta.get(found.orderNo).payments.push(tossPayment(found))
    return send(res, 200, found)
  }

  // ---- 관리자 (docs/05 7절) ----
  // 로그인: admin / admin1234 (환경변수 MOCK_ADMIN_PASSWORD 로 바꿀 수 있다). GET /__expire-admin 을 부르면 발급된 토큰이 모두 만료된다.
  if (req.method === 'POST' && pathname === '/api/admin/login') {
    const body = (await readBody(req)) ?? {}
    if (body.username !== 'admin' || body.password !== ADMIN_PASSWORD) {
      return send(res, 401, { code: 'UNAUTHORIZED', message: '아이디 또는 비밀번호가 올바르지 않습니다.' })
    }
    await new Promise((resolve) => setTimeout(resolve, 300))
    return send(res, 200, { accessToken: `mock-admin-token-${tokenEpoch}`, expiresIn: 28800 })
  }

  if (pathname.startsWith('/api/admin/')) {
    if (req.headers.authorization !== `Bearer mock-admin-token-${tokenEpoch}`) {
      return send(res, 401, { code: 'UNAUTHORIZED', message: '로그인이 필요합니다.' })
    }

    const sm = pathname.match(new RegExp('^/api/admin/stats/(summary|users|questions|products)$'))
    if (req.method === 'GET' && sm) {
      await new Promise((resolve) => setTimeout(resolve, 300))
      return send(res, 200, statsFor(sm[1], new URL(req.url, 'http://x').searchParams))
    }

    if (req.method === 'GET' && pathname === '/api/admin/reservations') return send(res, 200, listAdmin(new URL(req.url, 'http://x').searchParams))

    const am = pathname.match(/^\/api\/admin\/reservations\/([0-9]+)(\/status)?$/)
    if (am) {
      const orderNo = [...adminMeta].find(([, meta]) => meta.id === Number(am[1]))?.[0]
      if (!orderNo) return send(res, 404, { code: 'NOT_FOUND', message: '예약을 찾을 수 없습니다.' })
      if (req.method === 'GET' && !am[2]) return send(res, 200, adminDetail(orderNo))
      if (req.method === 'PATCH' && am[2]) {
        const target = (await readBody(req))?.status
        const info = reservations.get(orderNo)
        const meta = adminMeta.get(orderNo)
        await new Promise((resolve) => setTimeout(resolve, 400))
        const allowed = (info.status === 'RESERVED' && (target === 'PAID' || target === 'CANCELLED')) || (info.status === 'PAID' && target === 'CANCELLED')
        if (!allowed) return send(res, 409, { code: 'INVALID_TRANSITION', message: '현재 상태에서는 바꿀 수 없는 상태입니다.' })
        if (target === 'PAID') {
          info.paidAt = new Date().toISOString()
          meta.payments.push({ provider: 'ADMIN', method: null, amount: info.totalAmount, status: 'DONE', approvedAt: info.paidAt })
        } else {
          meta.cancelledAt = new Date().toISOString()
        }
        info.status = target
        info.payable = false
        return send(res, 200, adminDetail(orderNo))
      }
    }
  }
  if (req.method === 'GET' && pathname === '/__expire-admin') {
    tokenEpoch += 1
    return send(res, 200, { tokenEpoch })
  }

  if (req.method === 'GET' && pathname === '/__confirm-calls') return send(res, 200, { confirmCalls })

  if (req.method === 'POST' && new RegExp('^/api/products/[0-9]+/external-click$').test(pathname)) {
    console.log('external-click', pathname)
    return send(res, 204)
  }

  send(res, 404, { code: 'NOT_FOUND', message: '대상을 찾을 수 없습니다.' })
}).listen(PORT, () => console.log(`mock server: http://localhost:${PORT} (allow ${ORIGIN})`))
