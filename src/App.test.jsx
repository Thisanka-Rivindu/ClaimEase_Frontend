import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { fail, fakeBackend, ok } from './test/fakeBackend'
import { getSession, saveSession } from './utils/tokenStorage'

const officer = { id: 4, fullName: 'Nimal Perera', email: 'officer@test.lk', role: 'OFFICER' }
const session = { accessToken: 'a', refreshToken: 'r', user: officer }

function open(path) {
  window.history.pushState(null, '', path)
  render(<App />)
}

async function submitLogin(identifier, password) {
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText('Email or NIC'), identifier)
  await user.type(screen.getByLabelText('Password'), password)
  await user.click(screen.getByRole('button', { name: 'Log in' }))
}

describe('App login and routing', () => {
  let calls

  beforeEach(() => {
    calls = fakeBackend(({ url, body }) => {
      if (url === '/auth/login') {
        return body.password === 'right' ? ok(session) : fail(401, 'Invalid login details')
      }
      return ok(null)
    })
  })

  it('sends visitors to login, then to their role home', async () => {
    open('/officer')
    await submitLogin('officer@test.lk', 'right')

    expect(await screen.findByText(/Nimal Perera/, { selector: 'h1' })).toBeTruthy()
    expect(window.location.pathname).toBe('/officer')
    expect(getSession().accessToken).toBe('a')
  })

  it('shows the reason when login fails', async () => {
    open('/login')
    await submitLogin('officer@test.lk', 'wrong')

    expect(await screen.findByText('Invalid login details')).toBeTruthy()
    expect(getSession()).toBeNull()
  })

  it('asks for missing details without calling the backend', async () => {
    open('/login')
    await userEvent.click(await screen.findByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('Enter your email or NIC')).toBeTruthy()
    expect(screen.getByText('Enter your password')).toBeTruthy()
    expect(calls).toHaveLength(0)
  })

  it('keeps users logged in after a page reload', async () => {
    saveSession(session)
    open('/login')
    await waitFor(() => expect(window.location.pathname).toBe('/officer'))
  })

  it("refuses another role's pages", async () => {
    saveSession(session)
    open('/admin')
    expect(await screen.findByText('You do not have access to this page')).toBeTruthy()
  })

  it('shows a not found page for unknown addresses', async () => {
    saveSession(session)
    open('/nothing-here')
    expect(await screen.findByText('Page not found')).toBeTruthy()
  })

  it('makes users replace a temporary password before anything else', async () => {
    const temporary = { ...session, user: { ...officer, mustChangePassword: true } }
    const changed = { ...session, accessToken: 'b' }
    calls = fakeBackend(({ url, body }) => {
      if (url !== '/account/change-password') return ok(null)
      return body.currentPassword === 'temp1234'
        ? ok(changed)
        : fail(400, 'Some fields are invalid', { currentPassword: 'This is not your current password' })
    })
    saveSession(temporary)
    open('/officer')

    const user = userEvent.setup()
    const current = await screen.findByLabelText('Temporary password')
    await user.type(current, 'wrong')
    await user.type(screen.getByLabelText('New password'), 'MyOwn@6789')
    await user.type(screen.getByLabelText('Confirm new password'), 'different')
    await user.click(screen.getByRole('button', { name: 'Save password' }))
    expect(await screen.findByText('The passwords do not match')).toBeTruthy()
    expect(calls).toHaveLength(0)

    await user.clear(screen.getByLabelText('Confirm new password'))
    await user.type(screen.getByLabelText('Confirm new password'), 'MyOwn@6789')
    await user.click(screen.getByRole('button', { name: /Save password$/ }))
    expect(await screen.findByText('This is not your current password')).toBeTruthy()

    await user.clear(current)
    await user.type(current, 'temp1234')
    await user.click(screen.getByRole('button', { name: /Save password$/ }))
    expect(await screen.findByText(/Nimal Perera/, { selector: 'h1' })).toBeTruthy()
    expect(calls.at(-1)).toMatchObject({
      token: 'a',
      body: { currentPassword: 'temp1234', newPassword: 'MyOwn@6789' },
    })
    expect(getSession().accessToken).toBe('b')
  })

  it('logs out and cancels the refresh token', async () => {
    saveSession(session)
    open('/officer')
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Account menu' }))
    await user.click(await screen.findByText('Log out'))

    expect(await screen.findByLabelText('Email or NIC')).toBeTruthy()
    expect(getSession()).toBeNull()
    expect(calls).toContainEqual(expect.objectContaining({ url: '/auth/logout', body: { refreshToken: 'r' } }))
  })
})
