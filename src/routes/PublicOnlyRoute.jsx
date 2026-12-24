import { Navigate, Outlet, useLocation } from 'react-router'
import { ROLE_INFO } from '../constants/roles'
import { useAuth } from '../hooks/useAuth'

/** For the login page: sends logged-in users to the page they wanted, or their home. */
export default function PublicOnlyRoute() {
  const { user } = useAuth()
  const { state } = useLocation()
  if (!user) return <Outlet />

  const { home } = ROLE_INFO[user.role]
  // The remembered page may belong to whoever was logged in before
  const canReturn = state?.from === home || state?.from?.startsWith(`${home}/`)
  return <Navigate to={canReturn ? state.from : home} replace />
}
