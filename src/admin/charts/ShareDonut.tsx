import { Cell, Pie, PieChart } from 'recharts'
import { total } from '../../lib/statsView'
import { ShareLegend } from './ShareLegend'
import { byRank, shadeAt, type ShareItem } from './shades'

interface ShareDonutProps {
  items: ShareItem[]
  /** 가운데에 적는 합계 이름 */
  totalLabel: string
  label: string
}

/** 비율을 보는 값(성별, 출발 지역)을 도넛으로 그린다. 가운데에 합계, 아래에 범례. */
export function ShareDonut({ items, totalLabel, label }: ShareDonutProps) {
  const ranked = byRank(items)
  const sum = total(ranked)
  return (
    <div className="col g16">
      <div className="donut" role="img" aria-label={label}>
        <PieChart responsive style={{ width: '100%', height: 148 }} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
          <Pie
            data={ranked.filter((item) => item.count > 0)}
            dataKey="count"
            nameKey="label"
            innerRadius="64%"
            outerRadius="100%"
            paddingAngle={2}
            startAngle={90}
            endAngle={-270}
            stroke="none"
            isAnimationActive={false}
          >
            {ranked
              .map((item, index) => ({ item, index }))
              .filter(({ item }) => item.count > 0)
              .map(({ item, index }) => (
                <Cell key={item.label} fill={shadeAt(index)} />
              ))}
          </Pie>
        </PieChart>
        <div className="donut-center">
          <span className="fig num" style={{ fontSize: 24 }}>
            {sum.toLocaleString('ko-KR')}
          </span>
          <span className="t12 sub">{totalLabel}</span>
        </div>
      </div>
      <ShareLegend items={ranked} total={sum} />
    </div>
  )
}
