import { Outlet } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import ForbiddenPage from '../pages/errors/ForbiddenPage'

export default function RoleRoute({ allowedRoles }) {
  const { user } = useAuth()
  return allowedRoles.includes(user.role) ? <Outlet /> : <ForbiddenPage />
}
