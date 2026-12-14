// 조건 입력 화면의 입력값을 이 탭(sessionStorage)에만 잠시 둔다. "처음부터 다시"로 돌아와도 그대로 보이게 하려는 것이다.
// 이름·연락처 같은 개인정보는 없고, 탭을 닫으면 사라진다. 서버 목록(meta)과 맞지 않는 값은 버린다.

const KEY = 'conditionsDraft'

export interface ConditionsDraft {
  travelDate: string | null
  undecided: boolean
  people: number
  departRegion: string | null
  ageBand: string | null
  gender: string | null
}

/** 화면이 복원에 쓰는 서버 기준값 (docs/05 3.1절의 일부) */
export interface DraftLimits {
  dateRange: { min: string; max: string } | null
  maxPeople: number
  departRegions: string[]
  ageBands: string[]
  genders: string[]
}

/** 저장된 값에서 지금 서버 기준으로도 유효한 것만 골라낸다. 없는 값은 기본값이다. */
export function sanitizeDraft(raw: unknown, limits: DraftLimits): Partial<ConditionsDraft> {
  if (typeof raw !== 'object' || raw === null) return {}
  const v = raw as Record<string, unknown>
  const out: Partial<ConditionsDraft> = {}

  if (typeof v.travelDate === 'string' && limits.dateRange) {
    if (v.travelDate >= limits.dateRange.min && v.travelDate <= limits.dateRange.max) out.travelDate = v.travelDate
  }
  if (v.undecided === true) out.undecided = true
  if (typeof v.people === 'number' && Number.isInteger(v.people) && v.people >= 1 && v.people <= limits.maxPeople) {
    out.people = v.people
  }
  if (typeof v.departRegion === 'string' && limits.departRegions.includes(v.departRegion)) out.departRegion = v.departRegion
  if (typeof v.ageBand === 'string' && limits.ageBands.includes(v.ageBand)) out.ageBand = v.ageBand
  if (typeof v.gender === 'string' && limits.genders.includes(v.gender)) out.gender = v.gender
  return out
}

export function loadConditionsDraft(limits: DraftLimits): Partial<ConditionsDraft> {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? sanitizeDraft(JSON.parse(raw), limits) : {}
  } catch {
    return {}
  }
}

export function saveConditionsDraft(draft: ConditionsDraft): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft))
  } catch {
    // 저장 공간을 쓸 수 없으면 그냥 저장하지 않는다.
  }
}
