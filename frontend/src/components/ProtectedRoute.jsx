import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../store/authStore'

export default function ProtectedRoute() {
  const { user, loading } = useAuth()
  if (loading) return <div className="grid min-h-dvh place-items-center text-sm text-muted">Memuat…</div>
  return user ? <Outlet /> : <Navigate to="/login" replace />
}
