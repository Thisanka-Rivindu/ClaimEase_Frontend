import { EditOutlined, EyeOutlined, PlusOutlined, StopOutlined, UploadOutlined } from '@ant-design/icons'
import { App, Button, Card, Drawer, Empty, Input, Select, Table, Tooltip } from 'antd'
import { useCallback, useState } from 'react'
import { generatePath, useNavigate } from 'react-router'
import { deactivatePolicy, getPolicies, importPolicies } from '../../api/policyApi'
import LoadError from '../../components/common/LoadError'
import PageHeader from '../../components/common/PageHeader'
import ReasonModal from '../../components/common/ReasonModal'
import ImportPoliciesModal from '../../components/policy/ImportPoliciesModal'
import PolicyDetails from '../../components/policy/PolicyDetails'
import PolicyStatusTag from '../../components/policy/PolicyStatusTag'
import { COVER_TYPE, POLICY_STATUS, toOptions } from '../../constants/policy'
import { PATHS } from '../../constants/routePaths'
import { useApi } from '../../hooks/useApi'
import { formatDate } from '../../utils/dateUtils'
import { formatLkr } from '../../utils/formatLkr'

export default function PoliciesPage() {
  const navigate = useNavigate()
  const { message } = App.useApp()
  const [query, setQuery] = useState({ page: 0, size: 20 })
  const [viewing, setViewing] = useState(null)
  const [deactivating, setDeactivating] = useState(null)
  const [importOpen, setImportOpen] = useState(false)

  const { data, error, loading, reload } = useApi(useCallback(() => getPolicies(query), [query]))
  const filter = (change) => setQuery((q) => ({ ...q, ...change, page: 0 }))

  async function handleDeactivate(reason) {
    await deactivatePolicy(deactivating.id, reason)
    message.success(`Policy ${deactivating.policyNumber} deactivated`)
    setDeactivating(null)
    reload()
  }

  async function handleImport(file) {
    const { data: result } = await importPolicies(file)
    if (result.errors.length === 0) {
      message.success(`${result.imported} policies imported`)
      setImportOpen(false)
      reload()
    }
    return result
  }

  const columns = [
    { title: 'Policy', dataIndex: 'policyNumber' },
    { title: 'Policyholder', dataIndex: ['policyholder', 'fullName'] },
    { title: 'Vehicle', dataIndex: ['vehicle', 'registrationNo'] },
    { title: 'Cover', dataIndex: 'coverType', render: (type) => COVER_TYPE[type].label },
    { title: 'Cover amount', dataIndex: 'coverAmountLkr', align: 'right', render: formatLkr },
    { title: 'Valid to', dataIndex: 'validTo', render: formatDate },
    { title: 'Status', dataIndex: 'status', render: (status) => <PolicyStatusTag status={status} /> },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, policy) => {
        const cancelled = policy.status === 'CANCELLED'
        const action = (label, icon, onClick, props) => (
          <Tooltip title={label}>
            <Button type="text" icon={icon} aria-label={`${label} ${policy.policyNumber}`} onClick={onClick} {...props} />
          </Tooltip>
        )
        return (
          <div className="flex">
            {action('View', <EyeOutlined />, () => setViewing(policy))}
            {!cancelled &&
              action('Edit', <EditOutlined />, () => navigate(generatePath(PATHS.ADMIN_POLICY_EDIT, { id: policy.id })))}
            {!cancelled && action('Deactivate', <StopOutlined />, () => setDeactivating(policy), { danger: true })}
          </div>
        )
      },
    },
  ]

  return (
    <>
      <PageHeader
        title="Policies"
        description="Vehicle policies and who holds them"
        actions={
          <>
            <Button icon={<UploadOutlined />} onClick={() => setImportOpen(true)}>
              Import CSV
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate(PATHS.ADMIN_POLICY_NEW)}>
              New policy
            </Button>
          </>
        }
      />
      <Card>
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="w-full sm:w-80">
            <Input.Search
              allowClear
              placeholder="Search by policy, vehicle or name"
              aria-label="Search policies"
              onSearch={(search) => filter({ search: search || undefined })}
            />
          </div>
          <Select
            allowClear
            placeholder="Any status"
            aria-label="Status"
            options={toOptions(POLICY_STATUS)}
            onChange={(status) => filter({ status })}
            style={{ width: 150 }}
          />
          <Select
            allowClear
            placeholder="Any cover"
            aria-label="Cover type"
            options={toOptions(COVER_TYPE)}
            onChange={(coverType) => filter({ coverType })}
            style={{ width: 170 }}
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
            locale={{ emptyText: <Empty description={loading ? 'Loading policies' : 'No policies found'} /> }}
            pagination={{
              current: query.page + 1,
              pageSize: query.size,
              total: data?.totalElements,
              showSizeChanger: true,
              showTotal: (total) => `${total} policies`,
              onChange: (page, size) => setQuery((q) => ({ ...q, page: size === q.size ? page - 1 : 0, size })),
            }}
          />
        )}
      </Card>

      <Drawer
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing && `${viewing.policyNumber} · ${viewing.vehicle.registrationNo}`}
        extra={viewing && <PolicyStatusTag status={viewing.status} />}
      >
        {viewing && <PolicyDetails policy={viewing} showPolicyholder />}
      </Drawer>
      <ReasonModal
        open={Boolean(deactivating)}
        title={`Deactivate policy ${deactivating?.policyNumber ?? ''}?`}
        description="The policy will be cancelled and cannot be used for new claims. This cannot be undone."
        confirmText="Deactivate policy"
        onConfirm={handleDeactivate}
        onClose={() => setDeactivating(null)}
      />
      <ImportPoliciesModal open={importOpen} onImport={handleImport} onClose={() => setImportOpen(false)} />
    </>
  )
}
