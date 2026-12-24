import { Menu } from 'antd'
import { useLocation, useNavigate } from 'react-router'
import { menuFor } from '../../constants/menuItems'

export default function SideMenu({ role, onNavigate }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const pages = menuFor(role)
  // Pages under an entry, such as /admin/policies/new, highlight that entry. Home comes first, so search from the end.
  const active = pages.findLast(({ path }) => pathname === path || pathname.startsWith(`${path}/`))

  return (
    <Menu
      mode="inline"
      items={pages.map(({ path, label, Icon }) => ({ key: path, label, icon: <Icon /> }))}
      selectedKeys={active ? [active.path] : []}
      onClick={({ key }) => {
        navigate(key)
        onNavigate?.()
      }}
      style={{ borderInlineEnd: 0 }}
    />
  )
}
