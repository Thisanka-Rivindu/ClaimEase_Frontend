import api from './axiosInstance'

// These callers show or ignore errors themselves
const options = { skipErrorMessage: true }

export const login = (credentials) => api.post('/auth/login', credentials, options)
// Not under /auth, because it needs the access token
export const changePassword = (passwords) => api.post('/account/change-password', passwords, options)
export const logout = (refreshToken) => api.post('/auth/logout', { refreshToken }, options)
