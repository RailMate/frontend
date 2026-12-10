import { Route, Routes } from 'react-router-dom'
import { AdminLogin } from './admin/AdminLogin'
import { AdminReservationDetail } from './admin/AdminReservationDetail'
import { AdminReservations } from './admin/AdminReservations'
import { AdminStats } from './admin/AdminStats'
import { CustomerLayout } from './components/CustomerLayout'
import { Home } from './pages/Home'
import { Lookup } from './pages/Lookup'
import { NotFound } from './pages/NotFound'
import { PaymentFail } from './pages/PaymentFail'
import { PaymentSuccess } from './pages/PaymentSuccess'
import { ProductDetail } from './pages/ProductDetail'
import { Questions } from './pages/Questions'
import { ReservationComplete } from './pages/ReservationComplete'
import { Reserve } from './pages/Reserve'
import { Result } from './pages/Result'
import { Start } from './pages/Start'

// 경로는 docs/06-screens.md 1.1절의 표와 같다.
export function App() {
  return (
    <Routes>
      <Route element={<CustomerLayout />}>
        <Route index element={<Home />} />
        <Route path="start" element={<Start />} />
        <Route path="questions/:sessionId" element={<Questions />} />
        <Route path="result/:sessionId" element={<Result />} />
        <Route path="products/:productId" element={<ProductDetail />} />
        <Route path="products/:productId/reserve" element={<Reserve />} />
        <Route path="reservations/complete" element={<ReservationComplete />} />
        <Route path="payment/success" element={<PaymentSuccess />} />
        <Route path="payment/fail" element={<PaymentFail />} />
        <Route path="lookup" element={<Lookup />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* 관리자 화면: 고객 틀(상단 바)을 쓰지 않는다. 인증 확인은 F6에서 붙인다. */}
      <Route path="admin/login" element={<AdminLogin />} />
      <Route path="admin/reservations" element={<AdminReservations />} />
      <Route path="admin/reservations/:id" element={<AdminReservationDetail />} />
      <Route path="admin/stats" element={<AdminStats />} />
    </Routes>
  )
}
