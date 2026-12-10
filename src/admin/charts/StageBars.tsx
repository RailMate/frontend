import { Bar, BarChart, LabelList, XAxis, YAxis } from 'recharts'

export interface Stage {
  label: string
  value: number
  /** 앞 단계 대비 전환율 글(첫 단계는 없음) */
  note?: string
  /** 결제 줄: 주황색 */
  highlight?: boolean
}

const ROW = 48
const LABEL_WIDTH = 88
const VALUE_WIDTH = 56
const NOTE_WIDTH = 120

/** 단계별 현황: 줄마다 굵은 막대, 오른쪽에 건수와 앞 단계 대비 전환율. 막대 길이는 첫 단계를 100%로 본다. */
export function StageBars({ stages, label }: { stages: Stage[]; label: string }) {
  const max = Math.max(...stages.map((stage) => stage.value), 1)

  return (
    <BarChart
      role="img"
      aria-label={label}
      layout="vertical"
      data={stages}
      responsive
      style={{ width: '100%', height: stages.length * ROW }}
      margin={{ top: 0, right: VALUE_WIDTH + NOTE_WIDTH + 16, bottom: 0, left: 0 }}
      barCategoryGap={0}
      accessibilityLayer={false}
    >
      <XAxis type="number" domain={[0, max]} hide />
      <YAxis
        type="category"
        dataKey="label"
        width={LABEL_WIDTH}
        axisLine={false}
        tickLine={false}
        interval={0}
        tickMargin={12}
        tick={{ fill: 'var(--ink)', fontSize: 14, fontWeight: 500 }}
      />
      <Bar
        dataKey="value"
        barSize={36}
        radius={4}
        isAnimationActive={false}
        background={{ fill: 'var(--bg)', radius: 4 }}
        shape={(props: unknown) => {
          const { x, y, width, height, payload } = props as {
            x: number
            y: number
            width: number
            height: number
            payload: Stage
          }
          return (
            <rect
              x={x}
              y={y}
              width={Math.max(width, 0)}
              height={height}
              rx={4}
              fill={payload.highlight ? 'var(--amber)' : 'var(--navy)'}
            />
          )
        }}
      >
        <LabelList
          dataKey="value"
          content={(props: unknown) => {
            const { y, height, index } = props as { y: number; height: number; index: number }
            const stage = stages[index]
            const cy = y + height / 2
            return (
              <g>
                <text
                  x="100%"
                  dx={-NOTE_WIDTH}
                  y={cy}
                  dy="0.35em"
                  textAnchor="end"
                  fill="var(--ink)"
                  fontSize={18}
                  fontWeight={700}
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {stage.value.toLocaleString('ko-KR')}
                </text>
                {stage.note && (
                  <text
                    x="100%"
                    y={cy}
                    dy="0.35em"
                    textAnchor="end"
                    fill="var(--sub)"
                    fontSize={12}
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {stage.note}
                  </text>
                )}
              </g>
            )
          }}
        />
      </Bar>
    </BarChart>
  )
}
