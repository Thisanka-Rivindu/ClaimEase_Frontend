import { Descriptions } from 'antd'
import { ADD_ON, COVER_TYPE, VEHICLE_TYPE } from '../../constants/policy'
import { formatDate } from '../../utils/dateUtils'
import { formatLkr } from '../../utils/formatLkr'

export default function PolicyDetails({ policy, showPolicyholder }) {
  const { vehicle, policyholder } = policy
  const items = [
    showPolicyholder && {
      label: 'Policyholder',
      children: `${policyholder.fullName}${policyholder.nic ? ` (NIC ${policyholder.nic})` : ''}`,
    },
    {
      label: 'Vehicle',
      children: `${vehicle.make} ${vehicle.model} ${vehicle.year}, ${VEHICLE_TYPE[vehicle.vehicleType].label}`,
    },
    { label: 'Chassis number', children: vehicle.chassisNo },
    { label: 'Engine number', children: vehicle.engineNo },
    { label: 'Cover', children: COVER_TYPE[policy.coverType].label },
    { label: 'Add-ons', children: policy.addOns.map((a) => ADD_ON[a].label).join(', ') || 'None' },
    { label: 'Cover amount', children: formatLkr(policy.coverAmountLkr) },
    { label: 'Excess', children: formatLkr(policy.excessLkr) },
    { label: 'Valid', children: `${formatDate(policy.validFrom)} to ${formatDate(policy.validTo)}` },
  ].filter(Boolean)

  return <Descriptions column={1} size="small" items={items.map((item) => ({ key: item.label, ...item }))} />
}
