import { LockOutlined, LogoutOutlined, MenuOutlined, UserOutlined } from '@ant-design/icons'
import { Avatar, Button, Dropdown } from 'antd'
import { ROLE_INFO } from '../../constants/roles'

export default function TopBar({ user, onChangePassword, onLogout, onOpenMenu }) {
  const items = [
    { key: 'password', icon: <LockOutlined />, label: 'Change password', onClick: onChangePassword },
    { key: 'logout', icon: <LogoutOutlined />, label: 'Log out', onClick: onLogout },
  ]

  return (
    <header className="flex h-16 items-center justify-between border-0 border-b border-solid border-slate-200 bg-white px-4 lg:px-8">
      <div className="lg:invisible">
        <Button type="text" size="large" icon={<MenuOutlined />} aria-label="Open menu" onClick={onOpenMenu} />
      </div>
      <Dropdown menu={{ items }} trigger={['click']} placement="bottomRight">
        <Button type="text" size="large" aria-label="Account menu">
          <Avatar size="small" icon={<UserOutlined />} />
          <span className="hidden sm:inline">
            {user.fullName} <span className="text-slate-500">({ROLE_INFO[user.role].label})</span>
          </span>
        </Button>
      </Dropdown>
    </header>
  )
}
