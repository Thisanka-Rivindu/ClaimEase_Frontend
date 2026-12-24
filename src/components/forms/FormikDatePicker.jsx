import { DatePicker } from 'antd'
import dayjs from 'dayjs'
import { useField } from 'formik'
import FormikItem from './FormikItem'

const ISO = 'YYYY-MM-DD'

/** Date input. The form value is text such as "2026-12-31", as the API expects. */
export default function FormikDatePicker({ name, label, required, extra, ...pickerProps }) {
  const [field, meta, helpers] = useField(name)
  const error = meta.touched && meta.error

  return (
    <FormikItem name={name} label={label} required={required} error={error} extra={extra}>
      <DatePicker
        id={name}
        value={field.value ? dayjs(field.value) : null}
        onChange={(date) => helpers.setValue(date ? date.format(ISO) : null)}
        onBlur={() => helpers.setTouched(true)}
        format="D MMM YYYY"
        style={{ width: '100%' }}
        {...pickerProps}
      />
    </FormikItem>
  )
}
