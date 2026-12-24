import { AxiosError } from 'axios'
import api from '../api/axiosInstance'

/**
 * Answers API calls in tests without a network. `handler` gets
 * { url, body, token } and returns { status, data }.
 */
export function fakeBackend(handler) {
  const calls = []
  api.defaults.adapter = async (config) => {
    const call = {
      url: config.url,
      body: config.data ? JSON.parse(config.data) : undefined,
      token: config.headers.Authorization?.replace('Bearer ', ''),
    }
    calls.push(call)
    const { status, data } = await handler(call)
    const response = { status, data, headers: {}, config }
    if (status >= 400) {
      throw new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, null, response)
    }
    return response
  }
  return calls
}

export const ok = (data) => ({ status: 200, data: { success: true, message: 'OK', data } })
export const fail = (status, message, errors) => ({
  status,
  data: { success: false, status, message, errors },
})
