import { apiFetch } from './client'

// docs/05-api.md 3.1절

export interface CodeLabel {
  code: string
  label: string
}

export interface ConditionsMeta {
  /** 예약 가능한 회차가 없으면 null. 화면은 날짜를 "아직 정하지 않았어요"로 고정한다. */
  dateRange: { min: string; max: string } | null
  maxPeople: number
  departRegions: CodeLabel[]
  ageBands: CodeLabel[]
  genders: CodeLabel[]
}

export function getConditionsMeta(): Promise<ConditionsMeta> {
  return apiFetch<ConditionsMeta>('/api/meta/conditions')
}
