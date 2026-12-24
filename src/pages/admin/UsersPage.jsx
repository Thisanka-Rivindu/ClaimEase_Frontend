import { CheckCircleOutlined, EditOutlined, KeyOutlined, PlusOutlined, StopOutlined } from '@ant-design/icons'
import { App, Button, Card, Empty, Input, Select, Table, Tag, Tooltip } from 'antd'
import { useCallback, useState } from 'react'
import { generatePath, useNavigate } from 'react-router'
import { deactivateUser, getUserPage, reactivateUser, resetUserPassword } from '../../api/adminApi'
import LoadError from '../../components/common/LoadError'
import PageHeader from '../../components/common/PageHeader'
import ReasonModal from '../../components/common/ReasonModal'
import TemporaryPasswordModal from '../../components/user/TemporaryPasswordModal'
import { toOptions } from '../../constants/policy'
import { ROLE_INFO } from '../../constants/roles'
import { PATHS } from '../../constants/routePaths'
import { USER_STATUS } from '../../constants/user'
import { useApi } from '../../hooks/useApi'
import { useAuth } from '../../hooks/useAuth'

const ACTIONS = {
  deactivate: {
    label: 'Deactivate',
    icon: <StopOutlined />,
    danger: true,
    description: 'They will be logged out at once and cannot log in until you reactivate them.',
    send: deactivateUser,
    done: 'deactivated',
  },
  reactivate: {
    label: 'Reactivate',
    icon: <CheckCircleOutlined />,
    danger: false,
    description: 'They can log in again with the password they had before.',
    send: reactivateUser,
    done: 'reactivated',
  },
  reset: {
    label: 'Reset password',
    icon: <KeyOutlined />,
    danger: true,
    description: 'They will be logged out at once. You will get a new temporary password to give them.',
    send: resetUserPassword,
  },
}

export default function UsersPage() {
  const navigate = useNavigate()
  const { message } = App.useApp()
  const { user: me } = useAuth()
  const [query, setQuery] = useState({ page: 0, size: 20 })
  const [pending, setPending] = useState(null) // { user, ...one of ACTIONS }
  const [passwordResult, setPasswordResult] = useState(null)

  const { data, error, loading, reload } = useApi(useCallback(() => getUserPage(query), [query]))
  const filter = (change) => setQuery((q) => ({ ...q, ...change, page: 0 }))

  async function handleConfirm(reason) {
    const { user, send, done } = pending
    const { data: result } = await send(user.id, reason)
    if (done) message.success(`${user.fullName} ${done}`)
    else setPasswordResult(result)
    setPending(null)
    reload()
  }

  const iconButton = (user, label, icon, onClick, danger) => (
    <Tooltip key={label} title={label}>
      <Button type="text" danger={danger} icon={icon} aria-label={`${label} ${user.fullName}`} onClick={onClick} />
    </Tooltip>
  )
  const actionButton = (user, action) =>
    iconButton(user, action.label, action.icon, () => setPending({ user, ...action }), action.danger)

  function actionsFor(user) {
    if (user.status === 'INACTIVE') return [ACTIONS.reactivate]
    // Admins change their own password from the account menu, and cannot lock themselves out
    return user.id === me.id ? [] : [ACTIONS.reset, ACTIONS.deactivate]
  }

  const columns = [
    { title: 'Name', dataIndex: 'fullName' },
    { title: 'Email', dataIndex: 'email' },
    { title: 'NIC', dataIndex: 'nic', render: (nic) => nic ?? '–' },
    { title: 'Role', dataIndex: 'role', render: (role) => ROLE_INFO[role].label },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (status) => <Tag color={USER_STATUS[status].color}>{USER_STATUS[status].label}</Tag>,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, user) => (
        <div className="flex">
          {iconButton(user, 'Edit', <EditOutlined />, () =>
            navigate(generatePath(PATHS.ADMIN_USER_EDIT, { id: user.id })),
          )}
          {actionsFor(user).map((action) => actionButton(user, action))}
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Users"
        description="Everyone who can log in, and what they can do"
        actions={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate(PATHS.ADMIN_USER_NEW)}>
            New user
          </Button>
        }
      />
      <Card>
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="w-full sm:w-80">
            <Input.Search
              allowClear
              placeholder="Search by name, email or full NIC"
              aria-label="Search users"
              onSearch={(search) => filter({ search: search || undefined })}
            />
          </div>
          <Select
            allowClear
            placeholder="Any role"
            aria-label="Role"
            options={toOptions(ROLE_INFO)}
            onChange={(role) => filter({ role })}
            style={{ width: 170 }}
          />
          <Select
            allowClear
            placeholder="Any status"
            aria-label="Status"
            options={toOptions(USER_STATUS)}
            onChange={(status) => filter({ status })}
            style={{ width: 150 }}
          />
        </div>
        {error ? (
          <LoadError error={error} onRetry={reload} />
        ) : (
          <Table
            rowKey="id"
            columns={columns}
            dataSource={data?.content}
            loading={loading}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: <Empty description={loading ? 'Loading users' : 'No users found'} /> }}
            pagination={{
              current: query.page + 1,
              pageSize: query.size,
              total: data?.totalElements,
              showSizeChanger: true,
              showTotal: (total) => `${total} users`,
              onChange: (page, size) => setQuery((q) => ({ ...q, page: size === q.size ? page - 1 : 0, size })),
            }}
          />
        )}
      </Card>

      <ReasonModal
        open={Boolean(pending)}
        title={pending && `${pending.label}: ${pending.user.fullName}?`}
        description={pending?.description}
        confirmText={pending?.label}
        danger={pending?.danger}
        onConfirm={handleConfirm}
        onClose={() => setPending(null)}
      />
      <TemporaryPasswordModal result={passwordResult} onClose={() => setPasswordResult(null)} />
    </>
  )
}
