import { Area, AreaChart, LabelList, XAxis, YAxis } from 'recharts'
import type { ColumnItem } from './ColumnChart'

/** 순서가 있는 값(연령대)의 분포를 부드러운 곡선 영역으로 그린다. 점마다 값을 적는다. */
export function CurveChart({ items, label, height = 176 }: { items: ColumnItem[]; label: string; height?: number }) {
  const max = Math.max(...items.map((item) => item.value))
  return (
    <div role="img" aria-label={label}>
      <AreaChart
        responsive
        data={items}
        style={{ width: '100%', height }}
        margin={{ top: 24, right: 36, bottom: 0, left: 36 }}
      >
        <XAxis
          dataKey="label"
          interval={0}
          tickLine={false}
          axisLine={{ stroke: 'var(--line)' }}
          tick={{ fill: 'var(--sub)', fontSize: 12 }}
        />
        <YAxis hide domain={[0, max]} />
        <Area
          type="monotone"
          dataKey="value"
          stroke="var(--navy)"
          strokeWidth={2}
          fill="var(--navy)"
          fillOpacity={0.1}
          isAnimationActive={false}
          dot={{ r: 4, fill: 'var(--navy)', stroke: 'var(--card)', strokeWidth: 2 }}
          activeDot={false}
        >
          <LabelList dataKey="value" position="top" offset={10} fill="var(--ink)" fontSize={12} />
        </Area>
      </AreaChart>
    </div>
  )
}
