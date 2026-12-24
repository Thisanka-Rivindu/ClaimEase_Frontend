import { SafetyCertificateFilled } from '@ant-design/icons'

export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 text-xl font-semibold ${className}`}>
      <SafetyCertificateFilled aria-hidden />
      ClaimEase
    </span>
  )
}
