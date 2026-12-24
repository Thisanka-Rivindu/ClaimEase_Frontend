import { Select } from 'antd'
import { useField } from 'formik'
import FormikItem from './FormikItem'

export default function FormikSelect({ name, label, required, extra, ...selectProps }) {
  const [field, meta, helpers] = useField(name)
  const error = meta.touched && meta.error

  return (
    <FormikItem name={name} label={label} required={required} error={error} extra={extra}>
      <Select
        id={name}
        value={field.value ?? undefined}
        onChange={(value) => helpers.setValue(value ?? null)}
        onBlur={() => helpers.setTouched(true)}
        {...selectProps}
      />
    </FormikItem>
  )
}
