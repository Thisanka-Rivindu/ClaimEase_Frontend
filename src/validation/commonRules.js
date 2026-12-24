import * as Yup from 'yup'

const REGISTRATION_NO = /^\s*(([a-z]{2}\s+)?[a-z]{2,3}|\d{2,3})-\d{4}\s*$/i

export const requiredText = (message, max) =>
  Yup.string().trim().required(message).max(max, `Use up to ${max} characters`)

export const registrationNo = Yup.string()
  .required('Enter the registration number')
  .matches(REGISTRATION_NO, 'Use a format like WP CAB-1234 or 65-1234')

/** Old NIC (9 digits and V or X) or new NIC (12 digits). */
export const nic = Yup.string().matches(/^\s*(\d{9}[vx]|\d{12})?\s*$/i, 'Use 9 digits and V or X, or 12 digits')

export const mobilePhone = Yup.string()
  .required('Enter the mobile number')
  .matches(/^\s*07\d{8}\s*$/, 'Use a format like 0771234567')

/** Rupee amount: up to 13 digits before the decimal point and 2 after. */
export const lkrAmount = (message) =>
  Yup.number()
    .nullable()
    .typeError('Enter a number')
    .required(message)
    .max(9_999_999_999_999.99, 'Amount is too large')
    .test('decimals', 'Use up to 2 decimal places', (v) => v == null || Number(v.toFixed(2)) === v)

export const reason = requiredText('Enter a reason', 1000)
