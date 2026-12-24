import * as Yup from 'yup'

export const loginSchema = Yup.object({
  identifier: Yup.string().trim().max(150, 'Email or NIC is too long').required('Enter your email or NIC'),
  password: Yup.string().max(72, 'Password is too long').required('Enter your password'),
})
