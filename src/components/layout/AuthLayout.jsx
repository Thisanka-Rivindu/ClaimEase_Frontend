import { Outlet } from 'react-router'
import Logo from '../common/Logo'

export default function AuthLayout() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-brand-dark p-12 text-white lg:flex">
        <Logo />
        <div className="max-w-md">
          <p className="m-0 text-4xl leading-tight font-semibold">Vehicle claims, from accident to payment.</p>
          <p className="mt-4 text-lg text-white/80">
            Report an accident in minutes and see where your claim is at every stage.
          </p>
        </div>
        <p className="m-0 text-sm text-white/70">Vehicle insurance claims for Sri Lanka</p>
      </aside>
      <main className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Logo className="mb-10 text-brand lg:hidden" />
          <Outlet />
        </div>
      </main>
    </div>
  )
}
