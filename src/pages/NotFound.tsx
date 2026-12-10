import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <main className="page">
      <div className="col g16 state">
        <h1 className="t24">페이지를 찾을 수 없습니다</h1>
        <Link className="btn btn-primary" to="/">
          처음으로
        </Link>
      </div>
    </main>
  )
}
