import ErrorPage from './ErrorPage'

export default function ForbiddenPage() {
  return (
    <ErrorPage
      status="403"
      title="You do not have access to this page"
      subTitle="If you think you should, ask your administrator."
    />
  )
}
