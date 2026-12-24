import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import { fail, fakeBackend, ok } from '../test/fakeBackend'
import { saveSession } from '../utils/tokenStorage'

const policy = {
  id: 7,
  policyNumber: 'P-1',
  policyholder: { id: 2, fullName: 'Kamala Silva', email: 'kamala@test.lk', nic: '********5678' },
  vehicle: {
    registrationNo: 'WP CAB-1234',
    make: 'Toyota',
    model: 'Axio',
    year: 2018,
    vehicleType: 'CAR',
    chassisNo: 'CH-1',
    engineNo: 'EN-1',
  },
  coverType: 'COMPREHENSIVE',
  addOns: ['NATURAL_DISASTER'],
  coverAmountLkr: 5000000,
  excessLkr: 25000,
  validFrom: '2026-01-01',
  validTo: '2026-12-31',
  status: 'ACTIVE',
}
const page = (content) => ok({ content, page: 0, size: 20, totalElements: content.length, totalPages: 1 })

function openAs(role, path) {
  saveSession({ accessToken: 'a', refreshToken: 'r', user: { id: 1, fullName: 'Test', role } })
  window.history.pushState(null, '', path)
  render(<App />)
}

describe('policies', () => {
  let calls
  let respond

  beforeEach(() => {
    respond = {}
    calls = fakeBackend((call) => {
      const key = `${call.method} ${call.url}`
      if (respond[key]) return respond[key](call)
      if (key === 'get /policies') return page([policy])
      if (key === 'get /policies/7') return ok(policy)
      if (key === 'get /admin/users') return page([policy.policyholder])
      return ok(policy)
    })
  })
  const lastCall = (method, url) => calls.filter((c) => c.method === method && c.url === url).at(-1)

  it('lists policies for admins and searches', async () => {
    openAs('ADMIN', '/admin/policies')

    expect(await screen.findByText('P-1')).toBeTruthy()
    expect(screen.getByText('WP CAB-1234')).toBeTruthy()
    expect(screen.getByText('Rs. 5,000,000.00')).toBeTruthy()

    await userEvent.type(screen.getByPlaceholderText(/Search by policy/), 'cab{Enter}')
    await waitFor(() => expect(lastCall('get', '/policies').params).toMatchObject({ search: 'cab', page: 0 }))
  })

  it('needs a reason to deactivate', async () => {
    openAs('ADMIN', '/admin/policies')
    await userEvent.click(await screen.findByRole('button', { name: 'Deactivate P-1' }))
    const dialog = await screen.findByRole('dialog')

    await userEvent.click(within(dialog).getByRole('button', { name: 'Deactivate policy' }))
    expect(await within(dialog).findByText('Enter a reason')).toBeTruthy()
    expect(lastCall('post', '/policies/7/deactivate')).toBeUndefined()

    await userEvent.type(within(dialog).getByLabelText('Reason'), 'Sold vehicle')
    // jsdom never ends the loading icon's animation, so the name may still start with "loading"
    await userEvent.click(within(dialog).getByRole('button', { name: /Deactivate policy$/ }))
    await waitFor(() =>
      expect(lastCall('post', '/policies/7/deactivate')?.body).toEqual({ reason: 'Sold vehicle' }),
    )
  })

  it('edits a policy and shows backend errors on the field', async () => {
    respond['put /policies/7'] = () => fail(409, 'Already recorded', { 'vehicle.chassisNo': 'Different chassis' })
    openAs('ADMIN', '/admin/policies/7/edit')

    const make = await screen.findByLabelText('Make')
    expect(make.value).toBe('Toyota')
    await userEvent.clear(make)
    await userEvent.type(make, 'Honda')
    await userEvent.type(screen.getByLabelText('Reason for change'), 'Typo')
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Different chassis')).toBeTruthy()
    expect(lastCall('put', '/policies/7').body).toMatchObject({
      policyNumber: 'P-1',
      policyholderId: 2,
      validTo: '2026-12-31',
      coverAmountLkr: 5000000,
      reason: 'Typo',
      vehicle: { make: 'Honda' },
    })
  })

  it('checks a new policy before sending it', async () => {
    openAs('ADMIN', '/admin/policies/new')
    await userEvent.click(await screen.findByRole('button', { name: 'Create policy' }))

    expect(await screen.findByText('Enter the policy number')).toBeTruthy()
    expect(screen.getByText('Enter the registration number')).toBeTruthy()
    expect(calls.some((c) => c.method === 'post')).toBe(false)
  })

  it('lists the problems in a CSV file', async () => {
    respond['post /policies/import'] = () =>
      ok({ totalRows: 2, imported: 0, errors: [{ row: 3, field: 'make', message: 'Enter the make' }] })
    openAs('ADMIN', '/admin/policies')
    await userEvent.click(await screen.findByRole('button', { name: /Import CSV/ }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.upload(
      dialog.querySelector('input[type=file]'),
      new File(['x'], 'policies.csv', { type: 'text/csv' }),
    )
    await userEvent.click(within(dialog).getByRole('button', { name: 'Import' }))

    expect(await within(dialog).findByText('Enter the make')).toBeTruthy()
    expect(within(dialog).getByText(/Nothing was imported/)).toBeTruthy()
  })

  it('shows policyholders their own policies', async () => {
    openAs('POLICYHOLDER', '/policyholder/policies')

    expect(await screen.findByText('WP CAB-1234')).toBeTruthy()
    expect(screen.getByText('Rs. 5,000,000.00')).toBeTruthy()
    expect(screen.getByText('Active')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Deactivate/ })).toBeNull()
  })

  it('offers a retry when policies cannot be loaded', async () => {
    respond['get /policies'] = () => fail(500, 'Something went wrong')
    openAs('POLICYHOLDER', '/policyholder/policies')

    const retry = await screen.findByRole('button', { name: 'Try again' })
    delete respond['get /policies']
    await userEvent.click(retry)
    expect(await screen.findByText('WP CAB-1234')).toBeTruthy()
  })
})
