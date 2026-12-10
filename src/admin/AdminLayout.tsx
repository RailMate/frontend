import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { ADMIN_UNAUTHORIZED_EVENT } from '../api/client'
import { Logo } from '../components/Brand'
import { clearAdminToken, getAdminToken } from '../lib/storage'

/**
 * 관리자 화면 공통 틀: 왼쪽 메뉴와 본문.
 * 토큰이 없거나 서버가 401 을 주면 로그인 화면으로 보낸다(docs/06 3.1절).
 */
export function AdminLayout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const hasToken = getAdminToken() !== null

  useEffect(() => {
    function onUnauthorized() {
      queryClient.removeQueries({ queryKey: ['admin'] })
      navigate('/admin/login', { replace: true })
    }
    window.addEventListener(ADMIN_UNAUTHORIZED_EVENT, onUnauthorized)
    return () => window.removeEventListener(ADMIN_UNAUTHORIZED_EVENT, onUnauthorized)
  }, [navigate, queryClient])

  if (!hasToken) return <Navigate to="/admin/login" replace />

  function logout() {
    clearAdminToken()
    queryClient.removeQueries({ queryKey: ['admin'] })
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="admin">
      <nav className="side" aria-label="관리자 메뉴">
        <div className="side-brand">
          <Logo />
          <span>레일메이트 관리자</span>
        </div>
        <NavLink className="nav" to="/admin/reservations">
          예약 관리
        </NavLink>
        <NavLink className="nav" to="/admin/stats">
          통계
        </NavLink>
        <div className="grow" style={{ minHeight: 24 }} />
        <button type="button" className="nav nav-quiet" onClick={logout}>
          로그아웃
        </button>
      </nav>
      <main className="amain">
        <Outlet />
      </main>
    </div>
  )
}
