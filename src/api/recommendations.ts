import { apiFetch } from './client'

// docs/05-api.md 3.2 ~ 3.3.1절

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
