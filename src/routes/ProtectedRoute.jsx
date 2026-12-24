import { Navigate, Outlet, useLocation } from 'react-router'
import { PATHS } from '../constants/routePaths'
import { useAuth } from '../hooks/useAuth'

/** Only for logged-in users. Remembers the page, so login can return to it. */
export default function ProtectedRoute() {
  const { isAuthenticated, user } = useAuth()
  const { pathname, search } = useLocation()
  if (!isAuthenticated) {
    return <Navigate to={PATHS.LOGIN} replace state={{ from: pathname + search }} />
  }
  // The backend refuses everything else until a temporary password is changed
  if (user.mustChangePassword && pathname !== PATHS.CHANGE_PASSWORD) {
    return <Navigate to={PATHS.CHANGE_PASSWORD} replace />
  }
  return <Outlet />
}
