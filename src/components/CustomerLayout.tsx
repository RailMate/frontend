import { Link, Outlet } from 'react-router-dom'
import { Logo } from './Brand'

/** 고객 화면 공통 틀: 상단 바(서비스 이름 + 예약 조회), 본문, 하단 안내(docs/06 1.2절). */
export function CustomerLayout() {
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
      </header>
      <Outlet />
      <footer className="site-foot">
        <p className="t12 sub">본 서비스는 시제품이며 실제 예약·결제가 이루어지지 않습니다.</p>
      </footer>
    </div>
  )
}
