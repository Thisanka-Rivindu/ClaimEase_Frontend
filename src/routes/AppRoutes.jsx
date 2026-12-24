import { Navigate, Route, Routes } from 'react-router'
import AuthLayout from '../components/layout/AuthLayout'
import MainLayout from '../components/layout/MainLayout'
import { ROLE_INFO, ROLES } from '../constants/roles'
import { PATHS } from '../constants/routePaths'
import { useAuth } from '../hooks/useAuth'
import LoginPage from '../pages/auth/LoginPage'
import ForbiddenPage from '../pages/errors/ForbiddenPage'
import NotFoundPage from '../pages/errors/NotFoundPage'
import HomePage from '../pages/home/HomePage'
import ProtectedRoute from './ProtectedRoute'
import PublicOnlyRoute from './PublicOnlyRoute'
import RoleRoute from './RoleRoute'

function RoleHomeRedirect() {
  const { user } = useAuth()
  return <Navigate to={ROLE_INFO[user.role].home} replace />
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route element={<AuthLayout />}>
          <Route path={PATHS.LOGIN} element={<LoginPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<RoleHomeRedirect />} />
          {Object.values(ROLES).map((role) => (
            <Route key={role} path={ROLE_INFO[role].home} element={<RoleRoute allowedRoles={[role]} />}>
              <Route index element={<HomePage />} />
            </Route>
          ))}
          <Route path={PATHS.FORBIDDEN} element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
