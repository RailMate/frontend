import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiError, GENERIC_ERROR_MESSAGE } from '../api/client'
import {
  answerQuestion,
  getRecommendation,
  recommendationKey,
  type Question,
} from '../api/recommendations'
import { ErrorBox } from '../components/ErrorBox'
import { Loading } from '../components/Loading'
import { ProgressCard } from '../components/ProgressCard'
import { RouteGauge } from '../components/RouteGauge'

/** 결과를 정리하는 안내를 보여주는 시간 */
const FINISH_DELAY_MS = 1000

/** 취향 질문 (/questions/:sessionId). docs/06 2.3절 */
export function Questions() {
  const { sessionId = '' } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const key = recommendationKey(sessionId)

  // 조건 입력 화면이 첫 질문을 캐시에 넣어 둔다. 새로고침 등으로 캐시가 없으면 서버에서 다시 받는다.
  const stepQuery = useQuery({
    queryKey: key,
    queryFn: () => getRecommendation(sessionId),
    staleTime: Infinity,
  })
  const step = stepQuery.data

  const answer = useMutation({
    mutationFn: (vars: { question: Question; optionId: number }) =>
      answerQuestion(sessionId, { questionId: vars.question.id, optionId: vars.optionId }),
    onSuccess: (next) => queryClient.setQueryData(key, next),
    onError: (error) => {
      if (error instanceof ApiError && error.code === 'SESSION_COMPLETED') {
        navigate(`/result/${sessionId}`, { replace: true })
      } else if (error instanceof ApiError && !error.isTransient) {
        // 이미 답한 질문 등 서버와 화면이 어긋난 경우: 서버의 현재 단계로 맞춘다.
        void queryClient.invalidateQueries({ queryKey: key })
      }
    },
  })

  const completed = step?.status === 'COMPLETED'
  useEffect(() => {
    if (!completed) return
    const timer = window.setTimeout(() => navigate(`/result/${sessionId}`, { replace: true }), FINISH_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [completed, navigate, sessionId])

  if (stepQuery.isPending) {
    return (
      <main className="page page-card g24">
        <Loading />
      </main>
    )
  }

  if (!step) {
    const notFound = stepQuery.error instanceof ApiError && stepQuery.error.status === 404
    return (
      <main className="page page-card g24">
        {notFound ? (
          <div className="col g16 state">
            <p>진행 중이던 추천을 찾을 수 없습니다.</p>
            <Link className="btn btn-primary" to="/start">
              처음부터 다시
            </Link>
          </div>
        ) : (
          <ErrorBox error={stepQuery.error} onRetry={() => void stepQuery.refetch()} />
        )}
      </main>
    )
  }

  const question = step.question
  const pendingOptionId = answer.isPending ? answer.variables.optionId : null
  const errorMessage = answer.error
    ? answer.error instanceof ApiError
      ? answer.error.message
      : GENERIC_ERROR_MESSAGE
    : null

  return (
    <main className="page page-card g24">
      <RouteGauge asked={step.askedCount} max={step.maxQuestions} hasCurrent={question !== null} />
      <ProgressCard progress={step.progress} />

      {question ? (
        <>
          <h1 className="t24">{question.text}</h1>
          {errorMessage && (
            <p className="notice" role="alert">
              {errorMessage}
            </p>
          )}
          <div className="col g8">
            {question.options.map((option, index) => {
              const isLast = index === question.options.length - 1 // "상관없어요"는 항상 맨 아래
              return (
                <button
                  key={option.id}
                  type="button"
                  className={isLast ? 'opt opt-quiet' : 'opt'}
                  aria-pressed={pendingOptionId === option.id}
                  disabled={answer.isPending}
                  onClick={() => answer.mutate({ question, optionId: option.id })}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </>
      ) : (
        <div className="state" role="status">
          <h1 className="t24">추천 결과를 정리하고 있어요</h1>
        </div>
      )}

      <div className="grow"></div>
      <Link className="link-quiet" to="/start">
        처음부터 다시
      </Link>
    </main>
  )
}
