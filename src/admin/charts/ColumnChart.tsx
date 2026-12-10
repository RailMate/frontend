import { Bar, BarChart, Cell, LabelList, XAxis, YAxis } from 'recharts'

export interface ColumnItem {
  label: string
  value: number
}

/** 세로 막대. 가장 큰 값만 진한 남색으로 두고 나머지는 한 단계 옅게 한다. 값은 막대 위에 적는다. */
export function ColumnChart({ items, label, height = 148 }: { items: ColumnItem[]; label: string; height?: number }) {
  const max = Math.max(...items.map((item) => item.value))
  return (
    <div role="img" aria-label={label}>
      <BarChart
        responsive
        data={items}
        style={{ width: '100%', height }}
        margin={{ top: 20, right: 0, bottom: 0, left: 0 }}
      >
        <XAxis
          dataKey="label"
          interval={0}
          tickLine={false}
          axisLine={{ stroke: 'var(--line)' }}
          tick={{ fill: 'var(--sub)', fontSize: 12 }}
        />
        <YAxis hide domain={[0, max]} />
        <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={40} isAnimationActive={false}>
          {items.map((item) => (
            <Cell key={item.label} fill={item.value === max ? 'var(--navy)' : 'var(--off)'} />
          ))}
          <LabelList dataKey="value" position="top" fill="var(--ink)" fontSize={12} />
        </Bar>
      </BarChart>
    </div>
  )
}
