import { apiFetch } from './client'

// docs/05-api.md 3.2 ~ 3.3.2절

export interface QuestionOption {
  id: number
  label: string
}

export interface Question {
  id: number
  code: string
  text: string
  options: QuestionOption[]
}

/** 추천 단계 응답. 조건 저장, 답 제출, 현재 단계 조회가 모두 이 모양이다. */
export interface RecommendationStep {
  sessionId: string
  status: 'IN_PROGRESS' | 'COMPLETED'
  /** 질문 게이지의 찬 칸 수 */
  askedCount: number
  maxQuestions: number
  /** 추천 진행도 0~100 */
  progress: number
  /** 끝났으면 null */
  question: Question | null
}

export interface CreateRecommendationRequest {
  /** 미정이면 null */
  travelDate: string | null
  people: number
  departRegion: string
  ageBand: string
  gender: string
}

export function createRecommendation(body: CreateRecommendationRequest): Promise<RecommendationStep> {
  return apiFetch<RecommendationStep>('/api/recommendations', { method: 'POST', body })
}

export interface AnswerRequest {
  questionId: number
  optionId: number
}

export function getRecommendation(sessionId: string): Promise<RecommendationStep> {
  return apiFetch<RecommendationStep>(`/api/recommendations/${encodeURIComponent(sessionId)}`)
}

export function answerQuestion(sessionId: string, body: AnswerRequest): Promise<RecommendationStep> {
  return apiFetch<RecommendationStep>(`/api/recommendations/${encodeURIComponent(sessionId)}/answers`, {
    method: 'POST',
    body,
  })
}

/** 마지막 답 하나를 지우고 그 시점의 단계를 받는다("이전" 버튼). 첫 질문에서는 409 NO_ANSWER. docs/05 3.3.2절 */
export function undoLastAnswer(sessionId: string): Promise<RecommendationStep> {
  return apiFetch<RecommendationStep>(`/api/recommendations/${encodeURIComponent(sessionId)}/answers/last`, {
    method: 'DELETE',
  })
}

// docs/05-api.md 3.4절

export interface NearestSession {
  id: number
  departDate: string
  availableSeats: number
  /** 출발 확정(site_status = CONFIRMED) */
  confirmed: boolean
}

export interface ResultItem {
  rank: number
  productId: number
  title: string
  imageUrl: string | null
  comment: string
  durationLabel: string
  /** 가격을 알 수 없으면 null */
  minPrice: number | null
  bookingType: 'INTERNAL' | 'EXTERNAL_LINK'
  externalUrl: string | null
  /** EXTERNAL_LINK 상품은 null */
  nearestSession: NearestSession | null
}

export interface RecommendationResult {
  sessionId: string
  conditions: { travelDate: string | null; people: number }
  /** 0~3개 */
  items: ResultItem[]
}

export function getRecommendationResult(sessionId: string): Promise<RecommendationResult> {
  return apiFetch<RecommendationResult>(`/api/recommendations/${encodeURIComponent(sessionId)}/result`)
}

/** 추천 단계(현재 질문)의 쿼리 캐시 키. 조건 저장·답 제출 응답을 이 키에 넣어 둔다. */
export function recommendationKey(sessionId: string) {
  return ['recommendation', sessionId] as const
}
