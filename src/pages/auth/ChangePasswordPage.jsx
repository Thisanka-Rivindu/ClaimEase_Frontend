import { Alert, App, Button, Form, Typography } from 'antd'
import { Formik } from 'formik'
import { useNavigate } from 'react-router'
import FormikInput from '../../components/forms/FormikInput'
import { useAuth } from '../../hooks/useAuth'
import { changePasswordSchema } from '../../validation/authSchemas'

export default function ChangePasswordPage() {
  const { user, changePassword, logout } = useAuth()
  const { message } = App.useApp()
  const navigate = useNavigate()
  const forced = user.mustChangePassword

  async function handleSubmit({ currentPassword, newPassword }, { setErrors, setStatus }) {
    setStatus(null)
    try {
      await changePassword({ currentPassword, newPassword })
      message.success('Password changed')
      navigate('/', { replace: true })
    } catch (error) {
      const errors = error.errors ?? {}
      setErrors(errors)
      if (Object.keys(errors).length === 0) setStatus(error.message)
    }
  }

  return (
    <>
      <Typography.Title level={1} style={{ fontSize: 30, marginBottom: 4 }}>
        {forced ? 'Choose your password' : 'Change password'}
      </Typography.Title>
      <Typography.Paragraph type="secondary">
        {forced
          ? 'You logged in with a temporary password. Choose your own to continue.'
          : 'You will be logged out on your other devices.'}
      </Typography.Paragraph>
      <Formik
        initialValues={{ currentPassword: '', newPassword: '', confirmPassword: '' }}
        validationSchema={changePasswordSchema}
        onSubmit={handleSubmit}
      >
        {({ handleSubmit: submit, isSubmitting, status }) => (
          <Form layout="vertical" size="large" requiredMark={false} onSubmitCapture={submit}>
            {status && <Alert type="error" showIcon message={status} style={{ marginBottom: 24 }} />}
            <FormikInput
              name="currentPassword"
              label={forced ? 'Temporary password' : 'Current password'}
              type="password"
              autoComplete="current-password"
              autoFocus
            />
            <FormikInput
              name="newPassword"
              label="New password"
              type="password"
              autoComplete="new-password"
              extra="At least 8 characters"
            />
            <FormikInput
              name="confirmPassword"
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
            />
            <div className="flex flex-col gap-3">
              <Button type="primary" htmlType="submit" block loading={isSubmitting}>
                Save password
              </Button>
              <Button block onClick={forced ? logout : () => navigate('/')}>
                {forced ? 'Log out' : 'Cancel'}
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </>
  )
}
