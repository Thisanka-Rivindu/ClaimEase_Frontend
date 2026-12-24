import api from './axiosInstance'

// Pages show loading errors themselves, with a retry button
const inlineErrors = { skipErrorMessage: true }

export const getUsers = (params, options) => api.get('/admin/users', { params, ...options })
export const getUserPage = (params) => getUsers(params, inlineErrors)
export const getUser = (id) => api.get(`/admin/users/${id}`, inlineErrors)
export const createUser = (user) => api.post('/admin/users', user)
export const updateUser = (id, user) => api.put(`/admin/users/${id}`, user)
export const deactivateUser = (id, reason) => api.post(`/admin/users/${id}/deactivate`, { reason })
export const reactivateUser = (id, reason) => api.post(`/admin/users/${id}/reactivate`, { reason })
export const resetUserPassword = (id, reason) => api.post(`/admin/users/${id}/reset-password`, { reason })
