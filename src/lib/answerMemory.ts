// "이전"으로 돌아왔을 때 앞서 고른 선택지를 다시 선택된 상태로 보여주기 위한 기록.
// 서버는 지운 답을 알려주지 않으므로 이 탭(sessionStorage)에 질문별로 마지막에 고른 선택지를 둔다.

const key = (sessionId: string) => `answers:${sessionId}`

type Memory = Record<string, number>

function read(sessionId: string): Memory {
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(key(sessionId)) ?? '{}')
    return typeof parsed === 'object' && parsed !== null ? (parsed as Memory) : {}
  } catch {
    return {}
  }
}

export function rememberAnswer(sessionId: string, questionId: number, optionId: number): void {
  try {
    sessionStorage.setItem(key(sessionId), JSON.stringify({ ...read(sessionId), [questionId]: optionId }))
  } catch {
    // 저장할 수 없으면 기억하지 않는다. 화면은 선택 없이 다시 보인다.
  }
}

export function recalledAnswer(sessionId: string, questionId: number): number | null {
  const value = read(sessionId)[questionId]
  return typeof value === 'number' ? value : null
}
