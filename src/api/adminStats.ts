import { apiFetch } from './client'

// docs/05-api.md 7.5절 (관리자 통계)

/** 공통 쿼리. 기간은 추천 세션 생성일 기준이다. */
export interface StatsQuery {
  from?: string
  to?: string
  /** 시연용 화면이라 더미를 포함해 보여주는 것이 기본이다. */
  includeDummy: boolean
}

export interface StatsSummary {
  started: number
  completed: number
  reserved: number
  paid: number
  externalClicks: number
}

export interface CodeCount {
  code: string
  label: string
  count: number
}

export interface StatsUsers {
  ageBand: CodeCount[]
  gender: CodeCount[]
  departRegion: CodeCount[]
  people: { value: number; count: number }[]
  /** month 는 `2026-12` 또는 `UNDECIDED` */
  travelMonth: { month: string; count: number }[]
}

export interface QuestionStat {
  questionCode: string
  text: string
  askedCount: number
  options: { label: string; count: number; ratio: number }[]
}

export interface ProductStatsQuery extends StatsQuery {
  ageBand?: string
  gender?: string
}

export interface ProductStat {
  productId: number
  title: string
  bookingType: 'INTERNAL' | 'EXTERNAL_LINK'
  recommendedCount: number
  reservedCount: number
  paidCount: number
  externalClickCount: number
}

export function getStatsSummary(query: StatsQuery): Promise<StatsSummary> {
  return apiFetch<StatsSummary>('/api/admin/stats/summary', { query: { ...query } })
}

export function getStatsUsers(query: StatsQuery): Promise<StatsUsers> {
  return apiFetch<StatsUsers>('/api/admin/stats/users', { query: { ...query } })
}

export function getStatsQuestions(query: StatsQuery): Promise<QuestionStat[]> {
  return apiFetch<QuestionStat[]>('/api/admin/stats/questions', { query: { ...query } })
}

export function getStatsProducts(query: ProductStatsQuery): Promise<ProductStat[]> {
  return apiFetch<ProductStat[]>('/api/admin/stats/products', { query: { ...query } })
}
