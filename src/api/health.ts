import { apiFetch } from './client'

/** 잠든 서버를 깨우는 용도. 결과는 쓰지 않는다(docs/06 2.1절). */
export function wakeServer(): void {
  apiFetch<unknown>('/api/health').catch(() => {
    // 깨우기 실패는 화면에 알리지 않는다. 이어지는 실제 요청에서 오류를 처리한다.
  })
}
