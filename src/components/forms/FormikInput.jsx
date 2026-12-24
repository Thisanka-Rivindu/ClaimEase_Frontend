import { Form, Input } from 'antd'
import { useField } from 'formik'

/** AntD text input connected to Formik. Use type="password" for passwords. */
export default function FormikInput({ name, label, type = 'text', required, ...inputProps }) {
  const [field, meta] = useField(name)
  const error = meta.touched && meta.error
  const InputComponent = type === 'password' ? Input.Password : Input

  return (
    <Form.Item
      label={label}
      htmlFor={name}
      required={required}
      validateStatus={error ? 'error' : undefined}
      help={error || undefined}
    >
      <InputComponent id={name} aria-invalid={Boolean(error)} {...field} {...inputProps} />
    </Form.Item>
  )
}
