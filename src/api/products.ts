import { apiFetch } from './client'

/** 코레일 사이트로 이동한 기록을 남긴다(docs/05-api.md 4.2절). 응답 204. */
export function recordExternalClick(productId: number, sessionId?: string): Promise<void> {
  return apiFetch<void>(`/api/products/${productId}/external-click`, {
    method: 'POST',
    body: sessionId ? { sessionId } : {},
  })
}
