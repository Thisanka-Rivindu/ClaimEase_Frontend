import * as Yup from 'yup'

const MAX_BYTES = 72

export const loginSchema = Yup.object({
  identifier: Yup.string().trim().max(150, 'Email or NIC is too long').required('Enter your email or NIC'),
  password: Yup.string().max(72, 'Password is too long').required('Enter your password'),
})

export const changePasswordSchema = Yup.object({
  currentPassword: Yup.string().required('Enter your current password'),
  newPassword: Yup.string()
    .required('Enter a new password')
    .min(8, 'Use at least 8 characters')
    .test('bytes', 'Password is too long', (v) => !v || new TextEncoder().encode(v).length <= MAX_BYTES)
    .notOneOf([Yup.ref('currentPassword')], 'Choose a password you are not using now'),
  confirmPassword: Yup.string()
    .required('Enter the new password again')
    .oneOf([Yup.ref('newPassword')], 'The passwords do not match'),
})
