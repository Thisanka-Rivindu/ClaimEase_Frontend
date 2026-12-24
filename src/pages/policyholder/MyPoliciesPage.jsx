import { Card, Empty, Skeleton } from 'antd'
import { getPolicies } from '../../api/policyApi'
import LoadError from '../../components/common/LoadError'
import PageHeader from '../../components/common/PageHeader'
import PolicyDetails from '../../components/policy/PolicyDetails'
import PolicyStatusTag from '../../components/policy/PolicyStatusTag'
import { useApi } from '../../hooks/useApi'

const loadMyPolicies = () => getPolicies({ size: 100, sort: 'validTo,desc' })

function PolicyCards() {
  const { data, error, reload } = useApi(loadMyPolicies)

  if (error) return <LoadError error={error} onRetry={reload} />
  if (!data) return <Skeleton active paragraph={{ rows: 8 }} />
  if (data.content.length === 0) {
    return (
      <Card>
        <Empty description="You have no policies yet. Contact your insurance company if you expected to see one." />
      </Card>
    )
  }
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {data.content.map((policy) => (
        <Card
          key={policy.id}
          title={
            <div className="py-3">
              <div>{policy.vehicle.registrationNo}</div>
              <div className="text-sm font-normal text-slate-500">Policy {policy.policyNumber}</div>
            </div>
          }
          extra={<PolicyStatusTag status={policy.status} />}
        >
          <PolicyDetails policy={policy} />
        </Card>
      ))}
    </div>
  )
}

export default function MyPoliciesPage() {
  return (
    <>
      <PageHeader title="My policies" description="Your vehicles and what they are covered for" />
      <PolicyCards />
    </>
  )
}
