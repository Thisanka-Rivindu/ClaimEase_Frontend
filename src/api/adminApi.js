import api from './axiosInstance'

export const getUsers = (params) => api.get('/admin/users', { params })
