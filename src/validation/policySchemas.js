import dayjs from 'dayjs'
import * as Yup from 'yup'
import { lkrAmount, reason, registrationNo, requiredText } from './commonRules'

const fields = {
  policyNumber: requiredText('Enter the policy number', 30),
  policyholderId: Yup.number().nullable().required('Choose the policyholder'),
  vehicle: Yup.object({
    registrationNo,
    make: requiredText('Enter the make', 50),
    model: requiredText('Enter the model', 50),
    year: Yup.number()
      .nullable()
      .required('Enter the year of manufacture')
      .integer('Enter a valid year')
      .min(1900, 'Enter a valid year')
      .test('not-future', 'Year cannot be in the future', (v) => v == null || v <= dayjs().year() + 1),
    vehicleType: Yup.string().nullable().required('Choose the vehicle type'),
    chassisNo: requiredText('Enter the chassis number', 50),
    engineNo: requiredText('Enter the engine number', 50),
  }),
  coverType: Yup.string().nullable().required('Choose the cover type'),
  coverAmountLkr: lkrAmount('Enter the cover amount').moreThan(0, 'Cover amount must be more than zero'),
  excessLkr: lkrAmount('Enter the excess')
    .min(0, 'Excess cannot be negative')
    .test('below-cover', 'Excess must be less than the cover amount', function belowCover(excess) {
      const cover = this.parent.coverAmountLkr
      return excess == null || cover == null || excess < cover
    }),
  validFrom: Yup.string().nullable().required('Enter the start date'),
  validTo: Yup.string()
    .nullable()
    .required('Enter the end date')
    .test('after-start', 'End date must be after the start date', function afterStart(end) {
      const start = this.parent.validFrom
      return !end || !start || end >= start // ISO dates sort as text
    }),
}

export const policySchema = Yup.object(fields)
export const policyUpdateSchema = Yup.object({ ...fields, reason })
export const reasonSchema = Yup.object({ reason })
