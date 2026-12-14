import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiError, GENERIC_ERROR_MESSAGE } from '../api/client'
import {
  answerQuestion,
  getRecommendation,
  undoLastAnswer,
  recommendationKey,
  type Question,
} from '../api/recommendations'
import { ErrorBox } from '../components/ErrorBox'
import { Loading } from '../components/Loading'
import { ProgressCard } from '../components/ProgressCard'
import { RouteGauge } from '../components/RouteGauge'
import { Spinner } from '../components/Spinner'
import { recalledAnswer, rememberAnswer } from '../lib/answerMemory'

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
    onSuccess: (next, vars) => {
      rememberAnswer(sessionId, vars.question.id, vars.optionId)
      queryClient.setQueryData(key, next)
    },
    onError: (error) => {
      if (error instanceof ApiError && error.code === 'SESSION_COMPLETED') {
        navigate(`/result/${sessionId}`, { replace: true })
      } else if (error instanceof ApiError && !error.isTransient) {
        // 이미 답한 질문 등 서버와 화면이 어긋난 경우: 서버의 현재 단계로 맞춘다.
        void queryClient.invalidateQueries({ queryKey: key })
      }
    },
  })

  // 고른 선택지(아직 확인 전). 질문이 바뀌면 저절로 비워진다.
  const [picked, setPicked] = useState<{ questionId: number; optionId: number } | null>(null)
  const currentQuestionId = step?.question?.id ?? null
  useEffect(() => {
    window.scrollTo(0, 0) // 다음 질문은 위에서부터 보이게
  }, [currentQuestionId])

  const back = useMutation({
    mutationFn: () => undoLastAnswer(sessionId),
    onSuccess: (prev) => {
      // 돌아온 질문에서 앞서 고른 선택지를 다시 선택된 상태로 둔다(그 선택지가 아직 있을 때만).
      const earlier = prev.question ? recalledAnswer(sessionId, prev.question.id) : null
      const stillThere = earlier !== null && prev.question?.options.some((option) => option.id === earlier)
      setPicked(prev.question && stillThere ? { questionId: prev.question.id, optionId: earlier } : null)
      queryClient.setQueryData(key, prev)
    },
    onError: (error) => {
      if (error instanceof ApiError && error.code === 'SESSION_COMPLETED') {
        navigate(`/result/${sessionId}`, { replace: true })
      } else if (error instanceof ApiError && !error.isTransient) {
        void queryClient.invalidateQueries({ queryKey: key }) // 지울 답이 없는 경우 등: 서버의 현재 단계로 맞춘다.
      }
    },
  })
  const busy = answer.isPending || back.isPending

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
  const pickedOptionId = question && picked?.questionId === question.id ? picked.optionId : null
  const failure = answer.error ?? back.error
  const errorMessage = failure
    ? failure instanceof ApiError
      ? failure.message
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
                  aria-pressed={pickedOptionId === option.id}
                  disabled={busy}
                  onClick={() => setPicked({ questionId: question.id, optionId: option.id })}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
          <div className={step.askedCount > 0 ? 'btn-pair' : 'col'}>
            {step.askedCount > 0 && (
              <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => back.mutate()}>
                {back.isPending && <Spinner />}
                이전
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary"
              disabled={pickedOptionId === null || busy}
              onClick={() => pickedOptionId !== null && answer.mutate({ question, optionId: pickedOptionId })}
            >
              {answer.isPending && <Spinner />}
              확인
            </button>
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
