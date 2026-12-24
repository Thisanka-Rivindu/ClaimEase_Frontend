import { Form } from 'antd'

/** Label and error message shared by all Formik fields. */
export default function FormikItem({ name, label, required, error, extra, children }) {
  return (
    <Form.Item
      label={label}
      htmlFor={name}
      required={required}
      extra={extra}
      validateStatus={error ? 'error' : undefined}
      help={error || undefined}
    >
      {children}
    </Form.Item>
  )
}
