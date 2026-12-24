import { Button, Result } from 'antd'

export default function LoadError({ error, onRetry }) {
  return (
    <Result
      status="warning"
      title="This could not be loaded"
      subTitle={error.message}
      extra={<Button onClick={onRetry}>Try again</Button>}
    />
  )
}
