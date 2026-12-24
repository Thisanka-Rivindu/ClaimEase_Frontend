import { App, Button, Card, Form, Skeleton } from 'antd'
import { Formik } from 'formik'
import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { createUser, getUser, updateUser } from '../../api/adminApi'
import LoadError from '../../components/common/LoadError'
import PageHeader from '../../components/common/PageHeader'
import FormikInput from '../../components/forms/FormikInput'
import FormikSelect from '../../components/forms/FormikSelect'
import TemporaryPasswordModal from '../../components/user/TemporaryPasswordModal'
import { toOptions } from '../../constants/policy'
import { ROLE_INFO, ROLES } from '../../constants/roles'
import { PATHS } from '../../constants/routePaths'
import { useApi } from '../../hooks/useApi'
import { toFormikErrors } from '../../utils/formErrors'
import { userSchema, userUpdateSchema } from '../../validation/userSchemas'

const EMPTY = { fullName: '', email: '', nic: '', phone: '', role: null }

const toFormValues = ({ fullName, email, nic, phone, role }) => ({
  fullName,
  email,
  nic: nic ?? '',
  phone: phone ?? '',
  role,
  reason: '',
})

function UserForm({ user }) {
  const navigate = useNavigate()
  const { message } = App.useApp()
  const [created, setCreated] = useState(null)
  const goBack = () => navigate(PATHS.ADMIN_USERS)

  async function handleSubmit(values, { setErrors }) {
    try {
      if (user) {
        await updateUser(user.id, values)
        message.success('User updated')
        goBack()
      } else {
        const { data } = await createUser(values)
        setCreated(data)
      }
    } catch (error) {
      setErrors(toFormikErrors(error.errors))
    }
  }

  return (
    <>
      <Formik
        initialValues={user ? toFormValues(user) : EMPTY}
        validationSchema={user ? userUpdateSchema : userSchema}
        onSubmit={handleSubmit}
      >
        {({ handleSubmit: submit, isSubmitting, values }) => (
          <Form layout="vertical" onSubmitCapture={submit}>
            <Card style={{ maxWidth: 896 }}>
              <div className="grid gap-x-6 md:grid-cols-2">
                <FormikSelect
                  name="role"
                  label="Role"
                  options={toOptions(ROLE_INFO)}
                  disabled={Boolean(user)}
                  extra={user ? 'The role cannot be changed.' : 'This cannot be changed later.'}
                  required
                />
                <FormikInput name="fullName" label="Full name" required />
                <FormikInput name="email" label="Email" inputMode="email" extra="Used to log in" required />
                <FormikInput name="phone" label="Mobile number" inputMode="tel" placeholder="0771234567" required />
                <FormikInput name="nic" label="NIC" required={values.role === ROLES.POLICYHOLDER} />
              </div>
              {user && (
                <FormikInput
                  name="reason"
                  label="Reason for change"
                  type="textarea"
                  rows={2}
                  extra="Kept in the audit log."
                  required
                />
              )}
              <div className="flex gap-3">
                <Button type="primary" htmlType="submit" loading={isSubmitting}>
                  {user ? 'Save changes' : 'Add user'}
                </Button>
                <Button onClick={goBack}>Cancel</Button>
              </div>
            </Card>
          </Form>
        )}
      </Formik>
      <TemporaryPasswordModal result={created} onClose={goBack} />
    </>
  )
}

function EditUser({ id }) {
  const { data: user, error, reload } = useApi(useCallback(() => getUser(id), [id]))

  if (error) return <LoadError error={error} onRetry={reload} />
  if (!user) return <Skeleton active paragraph={{ rows: 6 }} />
  return <UserForm user={user} />
}

export default function UserFormPage() {
  const { id } = useParams()
  return (
    <>
      <PageHeader title={id ? 'Edit user' : 'New user'} />
      {id ? <EditUser key={id} id={id} /> : <UserForm />}
    </>
  )
}
