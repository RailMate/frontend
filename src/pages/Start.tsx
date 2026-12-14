import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError, GENERIC_ERROR_MESSAGE } from '../api/client'
import { getConditionsMeta, type ConditionsMeta } from '../api/meta'
import { createRecommendation, recommendationKey } from '../api/recommendations'
import { Calendar } from '../components/Calendar'
import { ChipGroup } from '../components/ChipGroup'
import { CountInput } from '../components/CountInput'
import { ErrorBox } from '../components/ErrorBox'
import { Loading } from '../components/Loading'
import { Spinner } from '../components/Spinner'
import { loadConditionsDraft, saveConditionsDraft } from '../lib/conditionsDraft'
import { formatMonthDay } from '../lib/date'
import { useSlowFlag } from '../lib/useSlowFlag'

/** 조건 입력 (/start). docs/06 2.2절 */
export function Start() {
  const meta = useQuery({ queryKey: ['meta', 'conditions'], queryFn: getConditionsMeta })

  return (
    <main className="page page-card wide">
      <h1 className="t24">여행 조건을 알려주세요</h1>
      {meta.isPending && <Loading />}
      {meta.isError && <ErrorBox error={meta.error} onRetry={() => void meta.refetch()} />}
      {meta.data && <ConditionsForm meta={meta.data} />}
    </main>
  )
}

function ConditionsForm({ meta }: { meta: ConditionsMeta }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { dateRange, maxPeople } = meta

  // "처음부터 다시"로 돌아와도 앞서 입력한 값이 남아 있게, 이 탭에 저장해 둔 값으로 시작한다.
  const [saved] = useState(() =>
    loadConditionsDraft({
      dateRange,
      maxPeople,
      departRegions: meta.departRegions.map((item) => item.code),
      ageBands: meta.ageBands.map((item) => item.code),
      genders: meta.genders.map((item) => item.code),
    }),
  )
  const [travelDate, setTravelDate] = useState<string | null>(saved.travelDate ?? null)
  const [undecidedChecked, setUndecidedChecked] = useState(saved.undecided ?? false)
  const [people, setPeople] = useState(saved.people ?? Math.min(2, maxPeople))
  const [departRegion, setDepartRegion] = useState<string | null>(saved.departRegion ?? null)
  const [ageBand, setAgeBand] = useState<string | null>(saved.ageBand ?? null)
  const [gender, setGender] = useState<string | null>(saved.gender ?? null)

  useEffect(() => {
    saveConditionsDraft({ travelDate, undecided: undecidedChecked, people, departRegion, ageBand, gender })
  }, [travelDate, undecidedChecked, people, departRegion, ageBand, gender])

  // 예약 가능한 출발일이 없으면 "아직 정하지 않았어요"로 고정한다.
  const undecided = dateRange === null || undecidedChecked
  const ready =
    (undecided || travelDate !== null) && departRegion !== null && ageBand !== null && gender !== null

  const submit = useMutation({
    mutationFn: createRecommendation,
    onSuccess: (step) => {
      if (step.status === 'COMPLETED') {
        navigate(`/result/${step.sessionId}`)
      } else {
        // 첫 질문을 캐시에 넣어, 질문 화면이 서버를 다시 부르지 않고 바로 그려지게 한다.
        queryClient.setQueryData(recommendationKey(step.sessionId), step)
        navigate(`/questions/${step.sessionId}`)
      }
    },
  })
  const slow = useSlowFlag(submit.isPending)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!ready || submit.isPending) return
    submit.mutate({
      travelDate: undecided ? null : travelDate,
      people,
      departRegion: departRegion!,
      ageBand: ageBand!,
      gender: gender!,
    })
  }

  const errorMessage = submit.error
    ? submit.error instanceof ApiError
      ? submit.error.message
      : GENERIC_ERROR_MESSAGE
    : null

  return (
    <form className="cond col g32" onSubmit={handleSubmit} noValidate>
      <div className="col g12">
        <div className="label">출발 희망일</div>
        {dateRange ? (
          <>
            <Calendar
              min={dateRange.min}
              max={dateRange.max}
              value={undecided ? null : travelDate}
              onChange={setTravelDate}
              disabled={undecided}
            />
            <p className="t14 sub">
              예약할 수 있는 출발일은 {formatMonthDay(dateRange.min)}부터 {formatMonthDay(dateRange.max)}까지예요.
              숙박 여행은 이어지는 질문에서 고를 수 있어요.
            </p>
          </>
        ) : (
          <p className="notice">현재 예약 가능한 출발일이 없어 날짜 없이 추천합니다.</p>
        )}
        <label className="check">
          <input
            type="checkbox"
            checked={undecided}
            disabled={dateRange === null}
            onChange={(event) => setUndecidedChecked(event.target.checked)}
          />
          아직 정하지 않았어요
        </label>
      </div>

      <div className="col g32">
        <div className="row between">
          <div className="label">인원</div>
          <div className="stepper">
            <button
              type="button"
              aria-label="인원 줄이기"
              disabled={people <= 1}
              onClick={() => setPeople((n) => Math.max(1, n - 1))}
            >
              −
            </button>
            <CountInput label="인원" value={people} min={1} max={maxPeople} onChange={setPeople} />
            <span className="count-unit">명</span>
            <button
              type="button"
              aria-label="인원 늘리기"
              disabled={people >= maxPeople}
              onClick={() => setPeople((n) => Math.min(maxPeople, n + 1))}
            >
              +
            </button>
          </div>
        </div>

        <div className="col g12">
          <div className="label">출발 지역</div>
          <ChipGroup
            fill
            ariaLabel="출발 지역"
            options={meta.departRegions}
            value={departRegion}
            onChange={setDepartRegion}
          />
        </div>

        <div className="col g12">
          <div className="row g8 row-base">
            <div className="label">나이</div>
            <span className="t14 sub">입력하시는 분 기준</span>
          </div>
          <ChipGroup ariaLabel="나이" options={meta.ageBands} value={ageBand} onChange={setAgeBand} />
        </div>

        <div className="col g12">
          <div className="label">성별</div>
          <ChipGroup fill ariaLabel="성별" options={meta.genders} value={gender} onChange={setGender} />
          <p className="t14 sub">나이와 성별은 서비스 개선을 위한 통계에만 사용됩니다.</p>
        </div>

        {errorMessage && (
          <p className="notice" role="alert">
            {errorMessage}
          </p>
        )}
        {slow && <p className="t14 sub">잠시만 기다려 주세요. 서버를 깨우는 중입니다.</p>}
        <button type="submit" className="btn btn-primary" disabled={!ready || submit.isPending}>
          {submit.isPending && <Spinner />}
          다음
        </button>
      </div>
    </form>
  )
}
