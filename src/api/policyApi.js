import api from './axiosInstance'

// Pages show loading errors themselves, with a retry button
const inlineErrors = { skipErrorMessage: true }

export const getPolicies = (params) => api.get('/policies', { params, ...inlineErrors })
export const getPolicy = (id) => api.get(`/policies/${id}`, inlineErrors)
export const createPolicy = (policy) => api.post('/policies', policy)
export const updatePolicy = (id, policy) => api.put(`/policies/${id}`, policy)
export const deactivatePolicy = (id, reason) => api.post(`/policies/${id}/deactivate`, { reason })

export function importPolicies(file) {
  const form = new FormData()
  form.append('file', file)
  return api.post('/policies/import', form, { timeout: 120_000 })
}
