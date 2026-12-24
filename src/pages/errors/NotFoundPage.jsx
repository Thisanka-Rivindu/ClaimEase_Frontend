import ErrorPage from './ErrorPage'

export default function NotFoundPage() {
  return <ErrorPage status="404" title="Page not found" subTitle="Check the address, or go back to your home page." />
}
