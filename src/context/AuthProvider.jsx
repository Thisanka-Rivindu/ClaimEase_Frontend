import { App } from 'antd'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import * as authApi from '../api/authApi'
import { setApiHandlers } from '../api/axiosInstance'
import { PATHS } from '../constants/routePaths'
import { clearSession, getSession, saveSession } from '../utils/tokenStorage'
import { AuthContext } from './AuthContext'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSession()?.user ?? null)
  const navigate = useNavigate()
  const { message } = App.useApp()

  useEffect(() => {
    setApiHandlers({
      onSessionExpired: () => {
        setUser(null)
        message.warning('Your session has expired. Please log in again.')
      },
      onForbidden: () => navigate(PATHS.FORBIDDEN),
      onError: (text) => message.error(text),
    })
  }, [message, navigate])

  // Follow logins and logouts made in other tabs
  useEffect(() => {
    const syncUser = () => setUser(getSession()?.user ?? null)
    window.addEventListener('storage', syncUser)
    return () => window.removeEventListener('storage', syncUser)
  }, [])

  const login = useCallback(async (credentials) => {
    const { data } = await authApi.login(credentials)
    saveSession(data)
    setUser(data.user)
  }, [])

  // The backend ends every earlier session, so it sends back a new one
  const changePassword = useCallback(async (passwords) => {
    const { data } = await authApi.changePassword(passwords)
    saveSession(data)
    setUser(data.user)
  }, [])

  const logout = useCallback(async () => {
    const refreshToken = getSession()?.refreshToken
    clearSession()
    setUser(null)
    // The user is logged out here even if the server cannot be reached
    if (refreshToken) await authApi.logout(refreshToken).catch(() => {})
  }, [])

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), login, logout, changePassword }),
    [user, login, logout, changePassword],
  )
  return <AuthContext value={value}>{children}</AuthContext>
}
