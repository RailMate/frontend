interface RouteGaugeProps {
  /** 답한 질문 수(찬 칸 수). 줄어들지 않는다. */
  asked: number
  max: number
  /** 지금 답할 질문이 있으면 true. 그 역을 굵은 테두리로 표시한다. */
  hasCurrent: boolean
}

/** 질문 게이지: 정차역 max개가 찍힌 노선. 답한 만큼 역과 선이 남색으로 차고, 기차가 지금 역에 서 있다(docs/06 2.3절). */
export function RouteGauge({ asked, max, hasCurrent }: RouteGaugeProps) {
  // 기차는 지금 답할 역에 선다. 질문이 모두 끝나면 마지막 역에 선다.
  const stop = Math.min(hasCurrent ? asked : asked - 1, max - 1)
  const left = ((Math.max(stop, 0) + 0.5) / max) * 100

  return (
    <div className="col g8">
      <div className="row between">
        <span className="t14 sub">질문</span>
        <span className="t14 b num">
          {asked} / {max}
        </span>
      </div>
      <div className="route-wrap" role="img" aria-label={`질문 ${max}개 중 ${asked}개 답함`}>
        <span className="train" style={{ left: `${left}%` }} aria-hidden="true">
          <svg viewBox="0 0 32 22" fill="none">
            <path d="M3 4a3 3 0 0 1 3-3h17c4 0 7 3 8 8l1 8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4Z" fill="currentColor" />
            <rect x="6" y="5" width="6" height="6" rx="1" fill="#FFFFFF" />
            <rect x="14" y="5" width="6" height="6" rx="1" fill="#FFFFFF" />
            <path d="M24 5h2.5c1.5 0 2.5 1.5 3 4H24V5Z" fill="#FFFFFF" />
            <rect x="3" y="13" width="28" height="2" fill="#F2A413" />
            <circle cx="9" cy="19" r="2.5" fill="currentColor" stroke="#FFFFFF" strokeWidth="1" />
            <circle cx="24" cy="19" r="2.5" fill="currentColor" stroke="#FFFFFF" strokeWidth="1" />
          </svg>
        </span>
        <div className="route">
          {Array.from({ length: max }, (_, i) => {
            const state = i < asked ? 'st-done' : i === asked && hasCurrent ? 'st-now' : ''
            return <span key={i} className={`st ${state}`.trim()}></span>
          })}
        </div>
      </div>
    </div>
  )
}
