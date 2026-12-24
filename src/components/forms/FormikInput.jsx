import { Input } from 'antd'
import { useField } from 'formik'
import FormikItem from './FormikItem'

const COMPONENTS = { text: Input, password: Input.Password, textarea: Input.TextArea }

/** AntD text input connected to Formik. `type` is text, password or textarea. */
export default function FormikInput({ name, label, type = 'text', required, extra, ...inputProps }) {
  const [field, meta] = useField(name)
  const error = meta.touched && meta.error
  const InputComponent = COMPONENTS[type]

  return (
    <FormikItem name={name} label={label} required={required} error={error} extra={extra}>
      <InputComponent id={name} aria-invalid={Boolean(error)} {...field} {...inputProps} />
    </FormikItem>
  )
}
