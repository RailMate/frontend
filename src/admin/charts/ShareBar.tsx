import { Bar, BarChart, XAxis, YAxis } from 'recharts'
import { total } from '../../lib/statsView'
import { ShareLegend } from './ShareLegend'
import { byRank, shadeAt, type ShareItem } from './shades'

/** 비율을 한 줄로 쌓은 막대와 범례. 선택지가 많은 질문별 응답과 희망 여행 월에 쓴다. */
export function ShareBar({ items, label }: { items: ShareItem[]; label: string }) {
  const ranked = byRank(items)
  const sum = total(ranked)
  const shown = ranked.map((item, index) => ({ item, index })).filter(({ item }) => item.count > 0)
  const row = Object.fromEntries(shown.map(({ index, item }) => [`k${index}`, item.count]))

  return (
    <div className="col g16">
      <div role="img" aria-label={label}>
        <BarChart
          responsive
          layout="vertical"
          data={[row]}
          style={{ width: '100%', height: 32 }}
          margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
        >
          <XAxis type="number" hide domain={[0, sum]} />
          <YAxis type="category" hide />
          {shown.map(({ index }, position) => (
            <Bar
              key={index}
              dataKey={`k${index}`}
              stackId="share"
              fill={shadeAt(index)}
              stroke="var(--card)"
              strokeWidth={1}
              barSize={32}
              isAnimationActive={false}
              radius={position === 0 ? [4, 0, 0, 4] : position === shown.length - 1 ? [0, 4, 4, 0] : 0}
            />
          ))}
        </BarChart>
      </div>
      <ShareLegend items={ranked} total={sum} />
    </div>
  )
}
