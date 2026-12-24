import { Alert, Button, Form, Typography } from 'antd'
import { Formik } from 'formik'
import FormikInput from '../../components/forms/FormikInput'
import { useAuth } from '../../hooks/useAuth'
import { loginSchema } from '../../validation/authSchemas'

export default function LoginPage() {
  const { login } = useAuth()

  // PublicOnlyRoute moves the user on once they are logged in
  async function handleSubmit(values, { setErrors, setStatus }) {
    setStatus(null)
    try {
      await login({ identifier: values.identifier.trim(), password: values.password })
    } catch (error) {
      setErrors(error.errors ?? {})
      setStatus(error.message)
    }
  }

  return (
    <>
      <Typography.Title level={1} style={{ fontSize: 30, marginBottom: 4 }}>
        Welcome back
      </Typography.Title>
      <Typography.Paragraph type="secondary">Log in to manage your claims.</Typography.Paragraph>
      <Formik
        initialValues={{ identifier: '', password: '' }}
        validationSchema={loginSchema}
        onSubmit={handleSubmit}
      >
        {({ handleSubmit: submit, isSubmitting, status }) => (
          <Form layout="vertical" size="large" requiredMark={false} onSubmitCapture={submit}>
            {status && <Alert type="error" showIcon message={status} style={{ marginBottom: 24 }} />}
            <FormikInput name="identifier" label="Email or NIC" autoComplete="username" autoFocus />
            <FormikInput name="password" label="Password" type="password" autoComplete="current-password" />
            <Button type="primary" htmlType="submit" block loading={isSubmitting}>
              Log in
            </Button>
          </Form>
        )}
      </Formik>
    </>
  )
}
