import { Drawer, Skeleton } from 'antd'
import { Suspense, useState } from 'react'
import { Outlet, useNavigate } from 'react-router'
import { PATHS } from '../../constants/routePaths'
import { useAuth } from '../../hooks/useAuth'
import Logo from '../common/Logo'
import SideMenu from './SideMenu'
import TopBar from './TopBar'

export default function MainLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="flex min-h-svh bg-slate-50">
      <nav
        aria-label="Main"
        className="hidden w-60 shrink-0 border-0 border-r border-solid border-slate-200 bg-white lg:block"
      >
        <Logo className="h-16 px-6 text-brand" />
        <SideMenu role={user.role} />
      </nav>
      <Drawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        placement="left"
        width={260}
        title={<Logo className="text-brand" />}
        styles={{ body: { padding: 0 } }}
      >
        <SideMenu role={user.role} onNavigate={() => setMenuOpen(false)} />
      </Drawer>
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          user={user}
          onChangePassword={() => navigate(PATHS.CHANGE_PASSWORD)}
          onLogout={logout}
          onOpenMenu={() => setMenuOpen(true)}
        />
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 lg:p-8">
          <Suspense fallback={<Skeleton active />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
