import { useAnimatedNumber } from '../lib/useAnimatedNumber'

/**
 * 추천 진행도 카드. 서버가 준 값(0~100)을 그대로 보여주고, 값이 바뀌면 막대와 숫자가 함께
 * 400ms 동안 움직인다(오르내림 모두). "정확도"라는 말은 쓰지 않는다(docs/06 2.3절).
 */
export function ProgressCard({ progress }: { progress: number }) {
  const shown = useAnimatedNumber(progress)

  return (
    <div className="progress">
      <div className="row between progress-head">
        <span className="t14">추천 진행도</span>
        <span className="fig num">
          {shown}
          <span>%</span>
        </span>
      </div>
      <div className="meter" role="img" aria-label={`추천 진행도 ${progress}퍼센트`}>
        <div style={{ width: `${progress}%` }}></div>
      </div>
      <div className="t14">답할수록 나에게 맞는 여행에 가까워져요.</div>
    </div>
  )
}
