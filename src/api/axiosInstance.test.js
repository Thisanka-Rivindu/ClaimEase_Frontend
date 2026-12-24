import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fail, fakeBackend, ok } from '../test/fakeBackend'
import { getSession, saveSession } from '../utils/tokenStorage'
import api, { setApiHandlers } from './axiosInstance'

const user = { id: 1, fullName: 'Test', role: 'OFFICER' }
const session = (n) => ({ accessToken: `access-${n}`, refreshToken: `refresh-${n}`, user })

describe('axiosInstance', () => {
  let handlers

  beforeEach(() => {
    handlers = { onSessionExpired: vi.fn(), onForbidden: vi.fn(), onError: vi.fn() }
    setApiHandlers(handlers)
    saveSession(session(1))
  })

  it('sends the token and returns the response envelope', async () => {
    const calls = fakeBackend(() => ok('hello'))

    expect(await api.get('/claims')).toMatchObject({ success: true, data: 'hello' })
    expect(calls[0].token).toBe('access-1')
  })

  it('does not send the token to auth endpoints', async () => {
    const calls = fakeBackend(() => ok(null))
    await api.post('/auth/login', {})
    expect(calls[0].token).toBeUndefined()
  })

  it('refreshes once for simultaneous 401s, then retries them', async () => {
    const calls = fakeBackend(({ url, token }) => {
      if (url === '/auth/refresh') return ok(session(2))
      return token === 'access-2' ? ok(url) : fail(401, 'Expired')
    })

    const results = await Promise.all([api.get('/a'), api.get('/b')])

    expect(results.map((r) => r.data)).toEqual(['/a', '/b'])
    expect(calls.filter((c) => c.url === '/auth/refresh')).toHaveLength(1)
    expect(getSession().refreshToken).toBe('refresh-2')
  })

  it('uses a session already renewed by another tab', async () => {
    const calls = fakeBackend(({ token }) => {
      if (token === 'access-2') return ok('done')
      saveSession(session(2)) // the other tab refreshes while this request is running
      return fail(401, 'Expired')
    })

    expect((await api.get('/a')).data).toBe('done')
    expect(calls.some((c) => c.url === '/auth/refresh')).toBe(false)
  })

  it('ends the session when the refresh token is rejected', async () => {
    fakeBackend(() => fail(401, 'Expired'))

    await expect(api.get('/a')).rejects.toMatchObject({ status: 401 })
    expect(getSession()).toBeNull()
    expect(handlers.onSessionExpired).toHaveBeenCalledOnce()
  })

  it('keeps the session when refresh fails for another reason', async () => {
    fakeBackend(({ url }) => (url === '/auth/refresh' ? fail(500, 'Down') : fail(401, 'Expired')))

    await expect(api.get('/a')).rejects.toBeTruthy()
    expect(getSession()).toEqual(session(1))
    expect(handlers.onSessionExpired).not.toHaveBeenCalled()
  })

  it('reports 403 to the forbidden handler', async () => {
    fakeBackend(() => fail(403, 'No'))
    await expect(api.get('/a')).rejects.toMatchObject({ status: 403 })
    expect(handlers.onForbidden).toHaveBeenCalledOnce()
  })

  it('shows the backend message and passes on field errors', async () => {
    fakeBackend(() => fail(400, 'Some fields are invalid', { nic: 'Invalid NIC' }))

    await expect(api.post('/a', {})).rejects.toMatchObject({
      status: 400,
      message: 'Some fields are invalid',
      errors: { nic: 'Invalid NIC' },
    })
    expect(handlers.onError).toHaveBeenCalledWith('Some fields are invalid')
  })

  it('leaves the message to the caller when asked to', async () => {
    fakeBackend(() => fail(422, 'Nope'))
    await expect(api.post('/a', {}, { skipErrorMessage: true })).rejects.toMatchObject({ message: 'Nope' })
    expect(handlers.onError).not.toHaveBeenCalled()
  })
})
