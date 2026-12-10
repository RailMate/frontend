import { percent } from '../../lib/statsView'
import { shadeAt, type ShareItem } from './shades'

/** 비율 차트 아래의 범례: 색 표시, 이름, 건수, 비율. 색만으로 구분하지 않게 숫자를 같이 적는다. */
export function ShareLegend({ items, total }: { items: ShareItem[]; total: number }) {
  return (
    <ul className="legend">
      {items.map((item, index) => (
        <li key={item.label}>
          <i className="legend-dot" style={{ background: shadeAt(index) }} aria-hidden="true" />
          <span className="legend-label">{item.label}</span>
          <span className="num legend-n">{item.count.toLocaleString('ko-KR')}</span>
          <span className="num legend-pct">{percent(item.count, total) ?? '-'}%</span>
        </li>
      ))}
    </ul>
  )
}
