import api from './axiosInstance'

// These callers show or ignore errors themselves
const options = { skipErrorMessage: true }

export const login = (credentials) => api.post('/auth/login', credentials, options)
export const logout = (refreshToken) => api.post('/auth/logout', { refreshToken }, options)
