import { Tag } from 'antd'
import { POLICY_STATUS } from '../../constants/policy'

export default function PolicyStatusTag({ status }) {
  const { label, color } = POLICY_STATUS[status]
  return (
    <Tag color={color} style={{ margin: 0 }}>
      {label}
    </Tag>
  )
}
