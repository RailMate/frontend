import { clearAdminToken, getAdminToken } from '../lib/storage'

// 서버 주소는 코드에 적지 않고 환경변수로만 쓴다.
const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

if (!BASE_URL) {
  console.error('VITE_API_BASE_URL 이 설정되지 않았습니다. .env.example 을 참고하세요.')
}

/** 관리자 토큰이 없거나 만료되어 서버가 401 을 줬을 때 window 로 보내는 이벤트(docs/06 3.1절). */
export const ADMIN_UNAUTHORIZED_EVENT = 'admin-unauthorized'

export const GENERIC_ERROR_MESSAGE = '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'

/** 서버 오류 응답(docs/05 1절)과 네트워크 오류를 같은 모양으로 다룬다. */
export class ApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }

  /** 5xx, 네트워크 오류: 사유를 보여주지 않고 "다시 시도"를 안내한다. */
  get isTransient(): boolean {
    return this.status === 0 || this.status >= 500
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  query?: Record<string, string | number | boolean | null | undefined>
  signal?: AbortSignal
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const url = `${BASE_URL}${path}`
  if (!query) return url
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== null && value !== undefined && value !== '') params.set(key, String(value))
  }
  const qs = params.toString()
  return qs ? `${url}?${qs}` : url
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return undefined
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

/**
 * 서버 호출 기본 함수.
 * - 성공: 응답 JSON(204는 undefined)
 * - 실패: ApiError. 4xx는 서버가 준 message 그대로, 5xx·네트워크 오류는 공통 문구
 * - `/api/admin/**`(로그인 제외)에는 Authorization 헤더를 붙인다
 */
export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, signal } = options
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json; charset=utf-8'

  const isAdminCall = path.startsWith('/api/admin/') && path !== '/api/admin/login'
  if (isAdminCall) {
    const token = getAdminToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  let response: Response
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(0, 'NETWORK', GENERIC_ERROR_MESSAGE)
  }

  const data = await readJson(response)

  if (response.status === 401 && isAdminCall) {
    clearAdminToken()
    window.dispatchEvent(new Event(ADMIN_UNAUTHORIZED_EVENT))
  }

  if (!response.ok) {
    const payload = (data ?? {}) as { code?: unknown; message?: unknown }
    const code = typeof payload.code === 'string' ? payload.code : 'INTERNAL'
    const message =
      response.status >= 500 || typeof payload.message !== 'string'
        ? GENERIC_ERROR_MESSAGE
        : payload.message
    throw new ApiError(response.status, code, message)
  }

  // 200 인데 JSON 이 아니면(예: 서버 주소가 틀려 HTML 이 온 경우) 서버 오류로 본다.
  if (response.status !== 204 && data === undefined) {
    throw new ApiError(502, 'INTERNAL', GENERIC_ERROR_MESSAGE)
  }
  return data as T
}
