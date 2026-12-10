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
const firstQuestion = {
  id: 2,
  code: 'Q02',
  text: '어떤 풍경이 보고 싶으세요?',
  options: [
    { id: 5, label: '바다와 섬' },
    { id: 6, label: '산과 숲' },
    { id: 7, label: '마을과 도시' },
    { id: 8, label: '상관없어요' },
  ],
}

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
    // 시험용: 인원을 20명으로 고르면 질문 없이 바로 끝나는 응답(COMPLETED)을 준다.
    if (body.people === 20) {
      return send(res, 201, { sessionId: SESSION_ID, status: 'COMPLETED', askedCount: 0, maxQuestions: 10, progress: 0, question: null })
    }
    return send(res, 201, { sessionId: SESSION_ID, status: 'IN_PROGRESS', askedCount: 0, maxQuestions: 10, progress: 0, question: firstQuestion })
  }

  send(res, 404, { code: 'NOT_FOUND', message: '대상을 찾을 수 없습니다.' })
}).listen(PORT, () => console.log(`mock server: http://localhost:${PORT} (allow ${ORIGIN})`))
