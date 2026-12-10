import { PolarAngleAxis, RadialBar, RadialBarChart } from 'recharts'

interface ConversionGaugeProps {
  /** 0~100. 나누는 수가 0이라 구할 수 없으면 null */
  value: number | null
  label: string
}

/** 전체 전환율 게이지. 결제와 이어진 숫자라 주황색을 쓴다. */
export function ConversionGauge({ value, label }: ConversionGaugeProps) {
  return (
    <div className="gauge" role="img" aria-label={label}>
      <RadialBarChart
        responsive
        data={[{ value: value ?? 0 }]}
        startAngle={90}
        endAngle={-270}
        innerRadius="76%"
        outerRadius="100%"
        barSize={14}
        style={{ width: '100%', height: 168 }}
        margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
      >
        <PolarAngleAxis type="number" domain={[0, 100]} tick={false} angleAxisId={0} />
        <RadialBar
          dataKey="value"
          angleAxisId={0}
          cornerRadius={7}
          fill="var(--amber)"
          background={{ fill: 'var(--bg)' }}
          isAnimationActive={false}
        />
      </RadialBarChart>
      <div className="donut-center">
        <span className="fig num">{value === null ? '-' : `${value}%`}</span>
        <span className="t12 sub">추천 시작 대비 결제</span>
      </div>
    </div>
  )
}
