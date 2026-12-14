import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { adminLogin } from '../api/admin'
import { ApiError, GENERIC_ERROR_MESSAGE } from '../api/client'
import { Logo } from '../components/Brand'
import { Spinner } from '../components/Spinner'
import { getAdminToken, setAdminToken } from '../lib/storage'

export function AdminLogin() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const login = useMutation({
    mutationFn: () => adminLogin(username.trim(), password),
    onSuccess: (data) => {
      setAdminToken(data.accessToken)
      navigate('/admin/reservations', { replace: true })
    },
  })

  // 이미 로그인한 탭이면 바로 예약 목록으로 간다.
  if (getAdminToken() && !login.isPending) return <Navigate to="/admin/reservations" replace />

  const canSubmit = username.trim() !== '' && password !== '' && !login.isPending

  function submit(event: FormEvent) {
    event.preventDefault()
    if (canSubmit) login.mutate()
  }

  const errorMessage = login.error
    ? login.error instanceof ApiError
      ? login.error.message
      : GENERIC_ERROR_MESSAGE
    : null

  return (
    <div className="admin alogin">
      <form className="acard col g16 alogin-card" onSubmit={submit}>
        <div className="row g8 b">
          <Logo />
          <span>레일메이트 관리자</span>
        </div>
        <h1 className="t24">로그인</h1>
        <div className="field">
          <label htmlFor="admin-username">아이디</label>
          <input
            id="admin-username"
            className="input"
            autoComplete="username"
            autoFocus
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="admin-password">비밀번호</label>
          <input
            id="admin-password"
            className="input"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        {errorMessage && (
          <p className="notice" role="alert">
            {errorMessage}
          </p>
        )}
        <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
          {login.isPending && <Spinner />}
          {login.isPending ? '로그인 중…' : '로그인'}
        </button>
      </form>
    </div>
  )
}
