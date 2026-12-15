interface RouteGaugeProps {
  /** 답한 질문 수(찬 칸 수). 줄어들지 않는다. */
  asked: number
  max: number
  /** 지금 답할 질문이 있으면 true. 그 역을 굵은 테두리로 표시한다. */
  hasCurrent: boolean
}

/** 기차 몸통 절반 폭(.train 의 60px). 노선 양 끝에서 기차가 밖으로 나가지 않게 한다. */
const TRAIN_HALF = 30

/** 질문 게이지: 정차역 max개가 찍힌 노선. 지나온 구간은 실선, 남은 구간은 점선이고 고속열차가 지금 역에 서 있다(docs/06 2.3절). */
export function RouteGauge({ asked, max, hasCurrent }: RouteGaugeProps) {
  // 기차는 지금 답할 역에 선다. 질문이 모두 끝나면 마지막 역에 선다.
  const stop = Math.min(hasCurrent ? asked : asked - 1, max - 1)
  const percent = ((Math.max(stop, 0) + 0.5) / max) * 100

  return (
    <div className="col g8">
      <div className="row between">
        <span className="t14 sub">질문</span>
        <span className="t14 b num">
          {asked} / {max}
        </span>
      </div>
      <div className="route-wrap" role="img" aria-label={`질문 ${max}개 중 ${asked}개 답함`}>
        <span
          className="train"
          style={{ left: `clamp(${TRAIN_HALF}px, ${percent}%, calc(100% - ${TRAIN_HALF}px))` }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 84 22" fill="none">
            <rect className="train-b" x="1" y="3" width="38" height="15" rx="3" />
            <rect className="train-w" x="5" y="6" width="5" height="4" rx="1" />
            <rect className="train-w" x="13" y="6" width="5" height="4" rx="1" />
            <rect className="train-w" x="21" y="6" width="5" height="4" rx="1" />
            <rect className="train-w" x="29" y="6" width="5" height="4" rx="1" />
            <rect className="train-y" x="1" y="12" width="38" height="1.6" />
            <path
              className="train-b"
              d="M41 17V6a3 3 0 0 1 3-3h20c9 0 16 6 19 13v1a1 1 0 0 1-1 1H42a1 1 0 0 1-1-1Z"
            />
            <rect className="train-w" x="45" y="6" width="5" height="4" rx="1" />
            <rect className="train-w" x="53" y="6" width="5" height="4" rx="1" />
            <path className="train-w" d="M62 6h2c5 0 9 3 12 7H62Z" />
            <rect className="train-y" x="41" y="12" width="33" height="1.6" />
            <rect className="train-d" x="39" y="10" width="2" height="3" />
            <circle className="train-d" cx="10" cy="19.5" r="2.2" />
            <circle className="train-d" cx="30" cy="19.5" r="2.2" />
            <circle className="train-d" cx="50" cy="19.5" r="2.2" />
            <circle className="train-d" cx="70" cy="19.5" r="2.2" />
          </svg>
        </span>
        <div className="route">
          <span className="route-line"></span>
          <span className="route-fill" style={{ width: `${percent}%` }}></span>
          {Array.from({ length: max }, (_, i) => {
            const state = i < asked ? 'stop-done' : i === asked && hasCurrent ? 'stop-now' : ''
            return <span key={i} className={`stop ${state}`.trim()} style={{ left: `${((i + 0.5) / max) * 100}%` }}></span>
          })}
        </div>
      </div>
    </div>
  )
}
