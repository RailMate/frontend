interface RouteGaugeProps {
  /** 답한 질문 수(찬 칸 수). 줄어들지 않는다. */
  asked: number
  max: number
  /** 지금 답할 질문이 있으면 true. 그 역을 굵은 테두리로 표시한다. */
  hasCurrent: boolean
}

/** 질문 게이지: 정차역 max개가 찍힌 노선. 답한 만큼 역과 선이 남색으로 찬다(docs/06 2.3절). */
export function RouteGauge({ asked, max, hasCurrent }: RouteGaugeProps) {
  return (
    <div className="col g8">
      <div className="row between">
        <span className="t14 sub">질문</span>
        <span className="t14 b num">
          {asked} / {max}
        </span>
      </div>
      <div className="route" role="img" aria-label={`질문 ${max}개 중 ${asked}개 답함`}>
        {Array.from({ length: max }, (_, i) => {
          const state = i < asked ? 'st-done' : i === asked && hasCurrent ? 'st-now' : ''
          return <span key={i} className={`st ${state}`.trim()}></span>
        })}
      </div>
    </div>
  )
}
