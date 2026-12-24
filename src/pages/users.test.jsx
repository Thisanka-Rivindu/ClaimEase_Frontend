import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import { fail, fakeBackend, ok } from '../test/fakeBackend'
import { saveSession } from '../utils/tokenStorage'

const admin = { id: 1, fullName: 'Test Admin', email: 'admin@test.lk', nic: null, role: 'ADMIN', status: 'ACTIVE' }
const kamala = {
  id: 2,
  fullName: 'Kamala Silva',
  email: 'kamala@test.lk',
  nic: '******678V',
  role: 'POLICYHOLDER',
  status: 'ACTIVE',
}
const sunil = { ...kamala, id: 3, fullName: 'Sunil Fernando', email: 'sunil@test.lk', status: 'INACTIVE' }
const detail = { ...kamala, nic: '912345678V', phone: '0771234567' }
const withPassword = { user: detail, temporaryPassword: 'Abcd2345Efgh' }

function open(path) {
  saveSession({ accessToken: 'a', refreshToken: 'r', user: admin })
  window.history.pushState(null, '', path)
  render(<App />)
}

describe('users', () => {
  let calls
  let respond

  beforeEach(() => {
    respond = {}
    calls = fakeBackend((call) => {
      const key = `${call.method} ${call.url}`
      if (respond[key]) return respond[key](call)
      if (key === 'get /admin/users') {
        return ok({ content: [admin, kamala, sunil], page: 0, size: 20, totalElements: 3, totalPages: 1 })
      }
      if (key === 'post /admin/users' || call.url.endsWith('/reset-password')) return ok(withPassword)
      return ok(detail)
    })
  })
  const lastCall = (method, url) => calls.filter((c) => c.method === method && c.url === url).at(-1)

  async function confirm(button, confirmText) {
    await userEvent.click(await screen.findByRole('button', { name: button }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.type(within(dialog).getByLabelText('Reason'), 'Asked by phone')
    await userEvent.click(within(dialog).getByRole('button', { name: confirmText }))
  }

  it('lists users and offers only the actions that apply', async () => {
    open('/admin/users')

    expect(await screen.findByText('kamala@test.lk')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Deactivate Kamala Silva' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Reactivate Sunil Fernando' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Reset password Sunil Fernando' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Edit Test Admin' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Deactivate Test Admin' })).toBeNull()

    await userEvent.type(screen.getByPlaceholderText(/Search by name/), 'kam{Enter}')
    await waitFor(() => expect(lastCall('get', '/admin/users').params).toMatchObject({ search: 'kam', page: 0 }))
  })

  it('deactivates with a reason', async () => {
    open('/admin/users')
    await confirm('Deactivate Kamala Silva', 'Deactivate')
    await waitFor(() =>
      expect(lastCall('post', '/admin/users/2/deactivate')?.body).toEqual({ reason: 'Asked by phone' }),
    )
    expect(await screen.findByText('Kamala Silva deactivated')).toBeTruthy()
  })

  it('reactivates with a reason', async () => {
    open('/admin/users')
    await confirm('Reactivate Sunil Fernando', 'Reactivate')
    await waitFor(() =>
      expect(lastCall('post', '/admin/users/3/reactivate')?.body).toEqual({ reason: 'Asked by phone' }),
    )
    expect(await screen.findByText('Sunil Fernando reactivated')).toBeTruthy()
  })

  it('shows the new temporary password after a reset', async () => {
    open('/admin/users')
    await confirm('Reset password Kamala Silva', 'Reset password')

    expect(await screen.findByText('Abcd2345Efgh')).toBeTruthy()
    expect(lastCall('post', '/admin/users/2/reset-password').body).toEqual({ reason: 'Asked by phone' })
  })

  it('needs a NIC for policyholders', async () => {
    open('/admin/users/new')
    await userEvent.click(await screen.findByLabelText('Role'))
    await userEvent.click(await screen.findByText('Policyholder', { selector: '.ant-select-item-option-content' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    expect(await screen.findByText("Enter the policyholder's NIC")).toBeTruthy()
    expect(screen.getByText('Enter the full name')).toBeTruthy()
    expect(calls.some((c) => c.method === 'post')).toBe(false)
  })

  it('adds a user and shows the temporary password once', async () => {
    open('/admin/users/new')
    await userEvent.click(await screen.findByLabelText('Role'))
    await userEvent.click(await screen.findByText('Garage', { selector: '.ant-select-item-option-content' }))
    await userEvent.type(screen.getByLabelText('Full name'), 'Lanka Motors')
    await userEvent.type(screen.getByLabelText('Email'), 'lanka@test.lk')
    await userEvent.type(screen.getByLabelText('Mobile number'), '0771234567')
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    expect(await screen.findByText('Abcd2345Efgh')).toBeTruthy()
    expect(lastCall('post', '/admin/users').body).toMatchObject({ role: 'GARAGE', email: 'lanka@test.lk', nic: '' })
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))
    await waitFor(() => expect(window.location.pathname).toBe('/admin/users'))
  })

  it('edits a user and shows backend errors on the field', async () => {
    respond['put /admin/users/2'] = () => fail(409, 'Already used', { email: 'Another user already has this email' })
    open('/admin/users/2/edit')

    const name = await screen.findByLabelText('Full name')
    expect(screen.getByLabelText('NIC').value).toBe('912345678V')
    await userEvent.clear(name)
    await userEvent.type(name, 'Kamala Perera')
    await userEvent.type(screen.getByLabelText('Reason for change'), 'Married')
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Another user already has this email')).toBeTruthy()
    expect(lastCall('put', '/admin/users/2').body).toMatchObject({ fullName: 'Kamala Perera', reason: 'Married' })
  })
})
