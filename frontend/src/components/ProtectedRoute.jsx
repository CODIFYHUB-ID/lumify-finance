import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../store/authStore'
import { AppSkeleton } from './Skeletons'

export default function ProtectedRoute() {
  const { user, loading } = useAuth()
  if (loading) return <AppSkeleton />
  return user ? <Outlet /> : <Navigate to="/login" replace />
}
