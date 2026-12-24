import { HomeOutlined } from '@ant-design/icons'
import { Menu } from 'antd'
import { useLocation, useNavigate } from 'react-router'
import { ROLE_INFO } from '../../constants/roles'

/** Menu items for a role. Add an entry here when a page is built. */
function itemsFor(role) {
  return [{ key: ROLE_INFO[role].home, icon: <HomeOutlined />, label: 'Home' }]
}

export default function SideMenu({ role, onNavigate }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  return (
    <Menu
      mode="inline"
      items={itemsFor(role)}
      selectedKeys={[pathname]}
      onClick={({ key }) => {
        navigate(key)
        onNavigate?.()
      }}
      style={{ borderInlineEnd: 0 }}
    />
  )
}
