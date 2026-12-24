import { Button, Result } from 'antd'
import { Link } from 'react-router'

export default function ErrorPage({ status, title, subTitle }) {
  return (
    <Result
      status={status}
      title={title}
      subTitle={subTitle}
      extra={
        <Link to="/">
          <Button type="primary">Go to home page</Button>
        </Link>
      }
    />
  )
}
