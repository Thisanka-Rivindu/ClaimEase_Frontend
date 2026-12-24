import axios from 'axios'
import { clearSession, getSession, saveSession } from '../utils/tokenStorage'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 30_000,
})

// Set by AuthProvider, so this file does not depend on React
let handlers = { onSessionExpired() {}, onForbidden() {}, onError() {} }
export function setApiHandlers(next) {
  handlers = next
}

const isAuthUrl = (url = '') => url.startsWith('/auth/')

api.interceptors.request.use((config) => {
  const token = getSession()?.accessToken
  if (token && !isAuthUrl(config.url)) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

/** Turns any failure into { status, code, message, errors }. */
function toApiError(error) {
  const body = error.response?.data
  return {
    status: error.response?.status,
    code: body?.error,
    message: body?.message ?? 'Cannot reach the server. Check your connection and try again.',
    errors: body?.errors ?? {},
  }
}

async function refreshSession() {
  const { refreshToken } = getSession()
  try {
    const { data } = await api.post('/auth/refresh', { refreshToken }, { skipErrorMessage: true })
    saveSession(data)
  } catch (error) {
    const current = getSession()
    // Refresh tokens work once: another tab may have used this one a moment ago
    if (current && current.refreshToken !== refreshToken) return
    if (error.status === 401) {
      clearSession()
      handlers.onSessionExpired()
    }
    throw error
  }
}

// Shared by all requests that fail at the same time, so only one refresh is sent
let refreshing = null

async function retryWithNewSession(config) {
  const usedToken = config.headers.Authorization?.replace('Bearer ', '')
  if (getSession()?.accessToken === usedToken) {
    refreshing ??= refreshSession().finally(() => {
      refreshing = null
    })
    await refreshing
  }
  return api.request({ ...config, isRetry: true })
}

api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const { config = {}, response } = error
    const canRefresh = response?.status === 401 && !isAuthUrl(config.url) && !config.isRetry
    if (canRefresh && getSession()) {
      return retryWithNewSession(config)
    }

    const apiError = toApiError(error)
    if (apiError.status === 403) {
      handlers.onForbidden()
    } else if (!config.skipErrorMessage) {
      handlers.onError(apiError.message)
    }
    return Promise.reject(apiError)
  },
)

export default api
