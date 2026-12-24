import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import AuthLayout from '../components/layout/AuthLayout'
import MainLayout from '../components/layout/MainLayout'
import { ROLE_INFO, ROLES } from '../constants/roles'
import { PATHS } from '../constants/routePaths'
import { useAuth } from '../hooks/useAuth'
import ChangePasswordPage from '../pages/auth/ChangePasswordPage'
import LoginPage from '../pages/auth/LoginPage'
import ForbiddenPage from '../pages/errors/ForbiddenPage'
import NotFoundPage from '../pages/errors/NotFoundPage'
import HomePage from '../pages/home/HomePage'
import ProtectedRoute from './ProtectedRoute'
import PublicOnlyRoute from './PublicOnlyRoute'
import RoleRoute from './RoleRoute'

// Loaded when first opened, to keep the first download small
const PoliciesPage = lazy(() => import('../pages/admin/PoliciesPage'))
const PolicyFormPage = lazy(() => import('../pages/admin/PolicyFormPage'))
const UsersPage = lazy(() => import('../pages/admin/UsersPage'))
const UserFormPage = lazy(() => import('../pages/admin/UserFormPage'))
const MyPoliciesPage = lazy(() => import('../pages/policyholder/MyPoliciesPage'))

const ROLE_PAGES = {
  [ROLES.POLICYHOLDER]: [{ path: PATHS.MY_POLICIES, element: <MyPoliciesPage /> }],
  [ROLES.ADMIN]: [
    { path: PATHS.ADMIN_POLICIES, element: <PoliciesPage /> },
    { path: PATHS.ADMIN_POLICY_NEW, element: <PolicyFormPage /> },
    { path: PATHS.ADMIN_POLICY_EDIT, element: <PolicyFormPage /> },
    { path: PATHS.ADMIN_USERS, element: <UsersPage /> },
    { path: PATHS.ADMIN_USER_NEW, element: <UserFormPage /> },
    { path: PATHS.ADMIN_USER_EDIT, element: <UserFormPage /> },
  ],
}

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
        <Route element={<AuthLayout />}>
          <Route path={PATHS.CHANGE_PASSWORD} element={<ChangePasswordPage />} />
        </Route>
        <Route element={<MainLayout />}>
          <Route path="/" element={<RoleHomeRedirect />} />
          {Object.values(ROLES).map((role) => (
            <Route key={role} path={ROLE_INFO[role].home} element={<RoleRoute allowedRoles={[role]} />}>
              <Route index element={<HomePage />} />
              {ROLE_PAGES[role]?.map((page) => (
                <Route key={page.path} {...page} />
              ))}
            </Route>
          ))}
          <Route path={PATHS.FORBIDDEN} element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
