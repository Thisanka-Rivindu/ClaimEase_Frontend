import { Card, Empty } from 'antd'
import { Link } from 'react-router'
import PageHeader from '../../components/common/PageHeader'
import { pagesFor } from '../../constants/menuItems'
import { ROLE_INFO } from '../../constants/roles'
import { useAuth } from '../../hooks/useAuth'

/** Landing page for every role: links to the pages they can use. */
export default function HomePage() {
  const { user } = useAuth()
  const pages = pagesFor(user.role)

  return (
    <>
      <PageHeader title={`Hello, ${user.fullName}`} description={ROLE_INFO[user.role].label} />
      {pages.length === 0 ? (
        <Card>
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Nothing here yet" />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map(({ path, label, description, Icon }) => (
            <Link key={path} to={path}>
              <Card hoverable>
                <Card.Meta
                  avatar={<Icon style={{ fontSize: 24 }} className="text-brand" />}
                  title={label}
                  description={description}
                />
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  )
}
