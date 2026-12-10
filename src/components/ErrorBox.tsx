import { ApiError, GENERIC_ERROR_MESSAGE } from '../api/client'

interface ErrorBoxProps {
  error: unknown
  onRetry?: () => void
}

/**
 * 요청 실패 안내(docs/06 1.3절).
 * 4xx 는 서버가 준 message 를 그대로, 5xx·네트워크 오류는 공통 문구와 "다시 시도" 버튼을 보여준다.
 */
export function ErrorBox({ error, onRetry }: ErrorBoxProps) {
  const apiError = error instanceof ApiError ? error : null
  const transient = apiError ? apiError.isTransient : true
  const message = apiError ? apiError.message : GENERIC_ERROR_MESSAGE

  return (
    <div className="col g16 state" role="alert">
      <p>{message}</p>
      {transient && onRetry && (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          다시 시도
        </button>
      )}
    </div>
  )
}
