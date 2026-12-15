import { Link, Outlet, useLocation } from 'react-router-dom'
import { FLOW_STEP_COUNT, flowStep } from '../lib/flowStep'
import { Logo } from './Brand'

/**
 * 고객 화면 공통 틀: 상단 바(서비스 이름 + 예약 조회), 본문, 하단 안내(docs/06 1.2절).
 * 상단 바 아래의 노선 선은 성향 찾기 → 추천 결과 → 예약 → 결제 중 어디까지 왔는지 보여준다.
 * 본문은 경로가 바뀔 때마다 새로 그려지며 짧게 나타난다(docs/06 4절).
 */
export function CustomerLayout() {
  const { pathname } = useLocation()
  const step = flowStep(pathname)

  return (
    <div className="screen">
      <header className="bar">
        <div className="bar-in">
          <Link className="brand" to="/">
            <Logo />
            <span>레일메이트</span>
          </Link>
          <Link className="btn btn-secondary btn-sm" to="/lookup">
            예약 조회
          </Link>
        </div>
        <div className="route-line" aria-hidden="true">
          <i style={{ transform: `scaleX(${step / FLOW_STEP_COUNT})` }} />
        </div>
      </header>
      <div className="page-in" key={pathname}>
        <Outlet />
      </div>
      <footer className="site-foot">
        <p className="t12 sub">본 서비스는 시제품이며 실제 예약·결제가 이루어지지 않습니다.</p>
      </footer>
    </div>
  )
}
