import * as Yup from 'yup'
import { ROLES } from '../constants/roles'
import { mobilePhone, nic, reason, requiredText } from './commonRules'

const fields = {
  fullName: requiredText('Enter the full name', 150),
  email: requiredText('Enter the email', 150).email('Enter a valid email'),
  phone: mobilePhone,
  role: Yup.string().nullable().required('Choose the role'),
  nic: nic.when('role', {
    is: ROLES.POLICYHOLDER,
    then: (rule) => rule.required("Enter the policyholder's NIC"),
  }),
}

export const userSchema = Yup.object(fields)
export const userUpdateSchema = Yup.object({ ...fields, reason })
