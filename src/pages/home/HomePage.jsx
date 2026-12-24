import { Card, Empty, Typography } from 'antd'
import { ROLE_INFO } from '../../constants/roles'
import { useAuth } from '../../hooks/useAuth'

/** Landing page for every role until its own pages are built. */
export default function HomePage() {
  const { user } = useAuth()

  return (
    <>
      <Typography.Title level={1} style={{ fontSize: 28, marginBottom: 4 }}>
        Hello, {user.fullName}
      </Typography.Title>
      <Typography.Paragraph type="secondary">{ROLE_INFO[user.role].label}</Typography.Paragraph>
      <Card>
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Nothing here yet" />
      </Card>
    </>
  )
}
